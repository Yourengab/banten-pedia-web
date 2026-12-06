export interface ExportEntity {
    id: string;
    name: string;
    normalized_name?: string | null;
    type: string;
    description?: string | null;
    image_url?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface ExportRelation {
    parent_id: string;
    child_id: string;
    notes?: string | null;
}

export const ENTITY_SUMMARY_CSV_HEADERS = [
    "id",
    "name",
    "normalized_name",
    "type",
    "description",
    "komponen_bahan",
    "digunakan_di",
    "image_url",
    "created_at",
    "updated_at",
];

/**
 * Escape a single cell value according to RFC 4180 CSV rules.
 */
export function escapeCsvCell(value: unknown): string {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

/**
 * Build a UTF-8 BOM CSV string so Excel opens Indonesian/special characters cleanly.
 */
export function buildCsvContent(headers: string[], rows: unknown[][]): string {
    const headerLine = headers.map(escapeCsvCell).join(",");
    const dataLines = rows.map((row) => row.map(escapeCsvCell).join(","));
    return "\uFEFF" + [headerLine, ...dataLines].join("\r\n");
}

/**
 * Format entities and their relations into 1-row-per-entity summary CSV rows.
 * `allEntities` is used for resolving related names even when `targetEntities` is filtered.
 */
export function formatEntitySummaryRows(
    targetEntities: ExportEntity[],
    allEntities: ExportEntity[],
    relations: ExportRelation[],
): string[][] {
    const entityById = new Map<string, ExportEntity>();
    for (const entity of allEntities) {
        entityById.set(entity.id, entity);
    }

    const childrenByParent = new Map<string, string[]>();
    const parentsByChild = new Map<string, string[]>();

    for (const rel of relations) {
        const parent = entityById.get(rel.parent_id);
        const child = entityById.get(rel.child_id);
        const noteSuffix = rel.notes?.trim() ? ` (${rel.notes.trim()})` : "";

        if (child) {
            const list = childrenByParent.get(rel.parent_id) ?? [];
            list.push(`${child.name}${noteSuffix}`);
            childrenByParent.set(rel.parent_id, list);
        }

        if (parent) {
            const list = parentsByChild.get(rel.child_id) ?? [];
            list.push(`${parent.name}${noteSuffix}`);
            parentsByChild.set(rel.child_id, list);
        }
    }

    return targetEntities.map((entity) => {
        const children = childrenByParent.get(entity.id) ?? [];
        const parents = parentsByChild.get(entity.id) ?? [];

        return [
            entity.id,
            entity.name,
            entity.normalized_name ?? "",
            entity.type,
            entity.description ?? "",
            children.join("; "),
            parents.join("; "),
            entity.image_url ?? "",
            entity.created_at ?? "",
            entity.updated_at ?? "",
        ];
    });
}

/**
 * Trigger a browser file download for the generated CSV string.
 */
export function downloadCsv(filename: string, csvContent: string): void {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
