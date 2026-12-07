import type {
  GdprArticleStatus,
  GdprEnrichedArticle,
  GdprEnrichedFinding,
  GdprIssueSummary,
  GdprLocation,
  GdprReport,
  GdprScoreStatus,
  GdprSeverity,
} from './types';
import {
  COMPACT_PATH_SEGMENTS,
  DEFAULT_ARTIFACT_NAME,
  DEFAULT_GDPR_SEVERITY,
  FALLBACK_SEVERITY_RANK,
  GDPR_SEVERITY_ORDER,
  GDPR_SEVERITY_RANK,
  GDPR_SEVERITY_STYLES,
  GDPR_SEVERITY_SUMMARY_KEY,
  SCORE_PASS_THRESHOLD,
  SCORE_WARNING_THRESHOLD,
} from './constants';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Normalise severity strings from JSON to our canonical GdprSeverity union */
export function normaliseSeverity(raw?: string): GdprSeverity {
  const upper = raw?.trim().toUpperCase() ?? '';
  if (upper === 'CRITICAL' || upper === 'HIGH' || upper === 'MEDIUM' || upper === 'LOW') {
    return upper as GdprSeverity;
  }
  return DEFAULT_GDPR_SEVERITY;
}

/** Normalise article status strings from JSON to a canonical status when recognised */
export function normaliseArticleStatus(raw?: string): GdprArticleStatus | null {
  const upper = raw?.trim().toUpperCase().replace(/_/g, ' ') ?? '';
  if (upper === 'COMPLIANT' || upper === 'NON-COMPLIANT' || upper === 'PARTIALLY COMPLIANT') {
    return upper;
  }
  return null;
}

/** Safe score formatter: clamps non-finite inputs to 0 and trims float noise */
export function normaliseScore(score?: number): number {
  if (typeof score !== 'number' || !Number.isFinite(score)) return 0;
  return Math.round(score * 10) / 10;
}

/** Build article short label: "Article 5" → "Art. 5" */
export function buildShortLabel(article?: string): string {
  return (article ?? '').trim().replace(/^Article\s+/i, 'Art. ');
}

/**
 * Extract a human-readable artifact name from project_path.
 * "/…/ecommerce-backend"  →  "Ecommerce Backend"
 */
export function getArtifactName(projectPath?: string): string {
  if (!projectPath || typeof projectPath !== 'string') return DEFAULT_ARTIFACT_NAME;
  const last = projectPath.replace(/\\/g, '/').split('/').filter(Boolean).pop() ?? '';
  return (
    last
      .replace(/[-_]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase()) || DEFAULT_ARTIFACT_NAME
  );
}

/**
 * Build the 4 KPI summary values consumed by GdprSummaryCards.
 * Returns raw counts so the view layer can apply colour classes from constants.
 */
export function buildGdprKpis(report: GdprReport): {
  overallScore: number;
  compliant: number;
  nonCompliant: number;
  partiallyCompliant: number;
} {
  const results = Array.isArray(report.results) ? report.results : [];
  let compliant = 0;
  let nonCompliant = 0;
  let partiallyCompliant = 0;

  for (const result of results) {
    const status = normaliseArticleStatus(result?.status);
    if (status === 'COMPLIANT') compliant++;
    else if (status === 'NON-COMPLIANT') nonCompliant++;
    else if (status === 'PARTIALLY COMPLIANT') partiallyCompliant++;
  }

  return {
    overallScore: normaliseScore(report.overall_score),
    compliant,
    nonCompliant,
    partiallyCompliant,
  };
}

/**
 * Map ProgressBar, score text, and score pill status strictly from numeric score thresholds.
 * Compliance status labels (e.g. Partially Compliant) are evaluated independently.
 */
export function getScoreStatus(score: number): GdprScoreStatus {
  const safeScore = normaliseScore(score);
  if (safeScore >= SCORE_PASS_THRESHOLD) return 'pass';
  if (safeScore >= SCORE_WARNING_THRESHOLD) return 'warning';
  return 'fail';
}

/**
 * Compact file path: show last N path segments for readability.
 * "ecommerce-backend/EcommerceApi/DTOs/AuthDtos.cs"  →  "DTOs/AuthDtos.cs"
 */
export function formatShortFilePath(filePath?: string): string {
  if (!filePath) return '';
  const parts = filePath.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts.slice(-COMPACT_PATH_SEGMENTS).join('/');
}

/** Sort findings from highest severity (CRITICAL) to lowest (LOW), preserving tie order. */
export function sortFindingsBySeverity(
  findings: readonly GdprEnrichedFinding[],
): GdprEnrichedFinding[] {
  return [...findings].sort(
    (first, second) =>
      (GDPR_SEVERITY_RANK[first.severity] ?? FALLBACK_SEVERITY_RANK) -
      (GDPR_SEVERITY_RANK[second.severity] ?? FALLBACK_SEVERITY_RANK),
  );
}

/** Count total and per-severity findings in a single pass. */
export function summarizeFindings(
  findings: readonly Pick<GdprEnrichedFinding, 'severity'>[],
): GdprIssueSummary {
  const summary: GdprIssueSummary = { total: 0, critical: 0, high: 0, medium: 0, low: 0 };
  for (const item of findings) {
    summary.total++;
    const key = GDPR_SEVERITY_SUMMARY_KEY[item.severity];
    if (key) summary[key]++;
  }
  return summary;
}

/** Collect unique non-empty trimmed strings while preserving encounter order. */
export function mergeUniqueStrings(
  ...groups: readonly (readonly (string | undefined)[] | undefined)[]
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const group of groups) {
    if (!group) continue;
    for (const raw of group) {
      const value = raw?.trim();
      if (value && !seen.has(value)) {
        seen.add(value);
        result.push(value);
      }
    }
  }
  return result;
}

/** Merge file locations while preserving order and removing exact path+line duplicates. */
function mergeUniqueLocations(
  existing: readonly GdprLocation[],
  incoming: readonly GdprLocation[],
): GdprLocation[] {
  const seen = new Set<string>();
  const merged: GdprLocation[] = [];
  for (const location of [...existing, ...incoming]) {
    const key = JSON.stringify([location.file_path ?? '', location.line_range ?? '']);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(location);
    }
  }
  return merged;
}

/**
 * Group findings by distinct (article, issue) pair so identical issue titles
 * across different GDPR articles remain separate, keeping highest severity
 * and merging locations + artifact lists.
 */
export function deduplicateFindingsByIssue(
  findings: readonly GdprEnrichedFinding[],
): GdprEnrichedFinding[] {
  const byArticleAndIssue = new Map<string, GdprEnrichedFinding>();

  for (const finding of findings) {
    const key = JSON.stringify([
      (finding.article ?? '').trim(),
      (finding.issue ?? '').trim(),
    ]);
    const findingArtifacts = mergeUniqueStrings(finding.artifacts, [finding.artifact]);
    const existing = byArticleAndIssue.get(key);

    if (!existing) {
      byArticleAndIssue.set(key, {
        ...finding,
        artifacts: findingArtifacts,
        locations: mergeUniqueLocations([], finding.locations ?? []),
      });
      continue;
    }

    const incomingRank = GDPR_SEVERITY_RANK[finding.severity] ?? FALLBACK_SEVERITY_RANK;
    const existingRank = GDPR_SEVERITY_RANK[existing.severity] ?? FALLBACK_SEVERITY_RANK;
    const primary = incomingRank < existingRank ? finding : existing;

    byArticleAndIssue.set(key, {
      ...primary,
      evidence: primary.evidence || existing.evidence || finding.evidence,
      recommendation:
        primary.recommendation || existing.recommendation || finding.recommendation,
      risk: primary.risk ?? existing.risk ?? finding.risk,
      artifact: primary.artifact || existing.artifact || finding.artifact,
      artifacts: mergeUniqueStrings(existing.artifacts, findingArtifacts),
      locations: mergeUniqueLocations(existing.locations ?? [], finding.locations ?? []),
    });
  }

  return Array.from(byArticleAndIssue.values());
}

/** Resolve whether a finding belongs to the selected artifact filter. */
export function matchesArtifactFilter(
  finding: Pick<GdprEnrichedFinding, 'artifact' | 'artifacts'>,
  selectedArtifact: string,
): boolean {
  if (selectedArtifact === 'all') return true;
  if (finding.artifacts?.length) {
    return finding.artifacts.includes(selectedArtifact);
  }
  return finding.artifact === selectedArtifact;
}

/** Resolve distinct artifact options from explicit lists, findings, and fallback name. */
export function resolveArtifactOptions(
  artifacts?: readonly string[],
  fallbackName?: string,
  findings: readonly Pick<GdprEnrichedFinding, 'artifact' | 'artifacts'>[] = [],
): string[] {
  const fromFindings = findings.flatMap((finding) => [finding.artifact, ...(finding.artifacts ?? [])]);
  const explicit = artifacts?.length ? artifacts : [fallbackName];
  return mergeUniqueStrings(explicit, fromFindings);
}

/**
 * Build article modal subtitle:
 * "Full article-by-article findings — Art. 13, 15, 17, 32, 5, 6"
 */
export function formatArticleListSubtitle(
  articles: readonly Pick<GdprEnrichedArticle, 'shortLabel'>[],
): string {
  if (articles.length === 0) return 'Full article-by-article findings';
  const labels = articles
    .map((article, index) => {
      if (index === 0) return article.shortLabel;
      const prevHasPrefix = /^Art\.\s+/i.test(articles[index - 1].shortLabel);
      return prevHasPrefix ? article.shortLabel.replace(/^Art\.\s+/i, '') : article.shortLabel;
    })
    .filter(Boolean);
  return labels.length > 0
    ? `Full article-by-article findings — ${labels.join(', ')}`
    : 'Full article-by-article findings';
}

/** Join non-empty labels with commas and "&" before the final item. */
function joinWithAmpersand(items: readonly string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
}

/**
 * Build issues modal subtitle:
 * "53 findings - Critical, High & Medium severity across 6 articles"
 */
export function formatComplianceIssuesSubtitle(
  issues: readonly Pick<GdprEnrichedFinding, 'article'>[],
  summary: GdprIssueSummary,
): string {
  if (summary.total === 0) return 'No open compliance findings';

  const activeSeverities = GDPR_SEVERITY_ORDER.filter(
    (severity) => summary[GDPR_SEVERITY_SUMMARY_KEY[severity]] > 0,
  ).map((severity) => GDPR_SEVERITY_STYLES[severity].label);

  const severityText = activeSeverities.length
    ? `${joinWithAmpersand(activeSeverities)} severity `
    : '';
  const articleCount = new Set(issues.map((issue) => issue.article).filter(Boolean)).size;

  return `${summary.total} ${summary.total === 1 ? 'finding' : 'findings'} - ${severityText}across ${articleCount} ${articleCount === 1 ? 'article' : 'articles'}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Core enrichment — single pass, O(findings) cross-matching
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Cross-match results[].findings (has risk, no severity) with
 * openComplianceIssues (has severity, no risk) by (article, issue) key.
 *
 * Uses a queue-map so duplicate issue titles within the same article are
 * matched in order and consumed correctly.
 */
export function buildEnrichedGdprData(report: GdprReport): {
  articles: GdprEnrichedArticle[];
  issues: GdprEnrichedFinding[];
  issueSummary: GdprIssueSummary;
} {
  const rawResults = Array.isArray(report.results) ? report.results : [];
  const rawIssues = Array.isArray(report.openComplianceIssues)
    ? report.openComplianceIssues
    : [];
  const defaultArtifact = report.project_path
    ? getArtifactName(report.project_path)
    : report.artifacts?.[0]?.trim() || DEFAULT_ARTIFACT_NAME;

  // ── Step 1: Build a queue-map keyed by (article, issue) for O(1) lookups ──
  const issueQueueMap = new Map<string, { severity: string; index: number }[]>();
  rawIssues.forEach((openIssue, index) => {
    const key = JSON.stringify([(openIssue?.article ?? '').trim(), (openIssue?.issue ?? '').trim()]);
    if (!issueQueueMap.has(key)) issueQueueMap.set(key, []);
    issueQueueMap.get(key)!.push({ severity: openIssue?.severity ?? '', index });
  });

  // ── Step 2: Enrich results[].findings with severity from matched open issues ──
  const articles: GdprEnrichedArticle[] = rawResults.map((articleResult, articleIndex) => {
    const articleName = articleResult?.article ?? '';
    const articleFindingsRaw = Array.isArray(articleResult?.findings) ? articleResult.findings : [];

    const findings: GdprEnrichedFinding[] = articleFindingsRaw.map((rawFinding, findingIndex) => {
      const key = JSON.stringify([articleName.trim(), (rawFinding?.issue ?? '').trim()]);
      const matched = issueQueueMap.get(key)?.shift();
      const artifact = rawFinding?.artifact?.trim() || articleResult?.artifact?.trim() || defaultArtifact;

      return {
        id: `${articleIndex}-${articleName}-${findingIndex}`,
        article: articleName,
        principle: articleResult?.principle ?? '',
        severity: normaliseSeverity(matched?.severity),
        issue: rawFinding?.issue ?? '',
        evidence: rawFinding?.evidence ?? '',
        locations: Array.isArray(rawFinding?.locations) ? rawFinding.locations : [],
        recommendation: rawFinding?.recommendation ?? '',
        risk: rawFinding?.risk,
        artifact,
        artifacts: artifact ? [artifact] : [],
      };
    });

    const articleArtifacts = mergeUniqueStrings(
      [articleResult?.artifact],
      findings.map((finding) => finding.artifact),
    );

    return {
      article: articleName,
      shortLabel: buildShortLabel(articleName),
      principle: articleResult?.principle ?? '',
      complianceScore: normaliseScore(articleResult?.compliance_score),
      status: articleResult?.status ?? '',
      findings,
      artifacts: articleArtifacts.length ? articleArtifacts : [defaultArtifact],
    };
  });

  // ── Step 3: Build issues list from openComplianceIssues, keeping 1-to-1 risk alignment ──
  const riskQueueMap = new Map<string, (string | undefined)[]>();
  for (const article of articles) {
    for (const finding of article.findings) {
      const key = JSON.stringify([finding.article.trim(), finding.issue.trim()]);
      if (!riskQueueMap.has(key)) riskQueueMap.set(key, []);
      // Push even when undefined so subsequent duplicates do not shift onto earlier entries
      riskQueueMap.get(key)!.push(finding.risk);
    }
  }

  const issues: GdprEnrichedFinding[] = rawIssues.map((openIssue, index) => {
    const articleName = openIssue?.article ?? '';
    const issueTitle = openIssue?.issue ?? '';
    const riskKey = JSON.stringify([articleName.trim(), issueTitle.trim()]);
    const riskVal = riskQueueMap.get(riskKey)?.shift();
    const artifact = openIssue?.artifact?.trim() || defaultArtifact;

    return {
      id: `oi-${index}`,
      article: articleName,
      principle: openIssue?.principle ?? '',
      severity: normaliseSeverity(openIssue?.severity),
      issue: issueTitle,
      evidence: openIssue?.evidence ?? '',
      locations: Array.isArray(openIssue?.locations) ? openIssue.locations : [],
      recommendation: openIssue?.recommendation ?? '',
      risk: riskVal,
      artifact,
      artifacts: artifact ? [artifact] : [],
    };
  });

  return {
    articles,
    issues,
    issueSummary: summarizeFindings(issues),
  };
}
