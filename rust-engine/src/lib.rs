//! Motor de afinidad para el portfolio adaptable de Matías Rodríguez.
//! Calcula relevancia y orden de los proyectos (EOR, DASH, BASE y Operativas/MDM)
//! frente a un perfil principal o a combinaciones de "puestos frontera".

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ProjectMeta {
    pub slug: &'static str,
    pub tags: &'static [&'static str],
    pub base_weight: u32,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RankedProject {
    pub slug: &'static str,
    pub score: u32,
}

pub const PROJECTS: [ProjectMeta; 4] = [
    ProjectMeta {
        slug: "eor",
        tags: &[
            "datos",
            "automatizacion",
            "sheets",
            "n8n",
            "postgres",
            "render",
            "logistica",
            "funcional",
            "qa",
        ],
        base_weight: 30,
    },
    ProjectMeta {
        slug: "dash",
        tags: &[
            "datos",
            "hub",
            "sql",
            "postgres",
            "sheets",
            "ux",
            "frontend",
            "logistica",
            "funcional",
        ],
        base_weight: 28,
    },
    ProjectMeta {
        slug: "base",
        tags: &[
            "taller",
            "flota",
            "ux",
            "frontend",
            "mobile",
            "logistica",
            "funcional",
            "qa",
            "soporte",
        ],
        base_weight: 26,
    },
    ProjectMeta {
        slug: "operativas-mdm",
        tags: &[
            "sheets",
            "automatizacion",
            "alertas",
            "viajes",
            "mdm",
            "android",
            "soporte",
            "logistica",
            "qa",
        ],
        base_weight: 20,
    },
];

/// Devuelve las etiquetas objetivo asociadas a cada lente/perfil o puesto frontera.
pub fn lens_keywords(lens: &str) -> Vec<&'static str> {
    match lens.trim().to_ascii_lowercase().as_str() {
        "logistica" => vec!["logistica", "datos", "taller", "flota", "viajes", "sheets"],
        "automatizacion" => vec!["automatizacion", "n8n", "postgres", "datos", "alertas", "render"],
        "ux" | "ux-ui" | "frontend" => vec!["ux", "frontend", "mobile", "hub", "taller"],
        "funcional" => vec!["funcional", "hub", "datos", "taller", "sheets", "sql"],
        "soporte" | "mdm" => vec!["soporte", "mdm", "android", "taller", "alertas"],
        "qa" => vec!["qa", "datos", "taller", "android", "postgres"],
        // Puestos frontera (cruce de 2 areas)
        "frontera-ops-auto" => vec!["logistica", "automatizacion", "datos", "n8n", "sheets", "alertas"],
        "frontera-ux-datos" => vec!["ux", "frontend", "hub", "datos", "sql"],
        _ => vec!["datos", "hub", "taller", "automatizacion"],
    }
}

/// Rankea los proyectos en orden descendente de afinidad para una o más lentes.
pub fn rank_projects(lenses: &[&str]) -> Vec<RankedProject> {
    let mut keywords: Vec<&'static str> = Vec::new();
    for lens in lenses {
        for kw in lens_keywords(lens) {
            if !keywords.contains(&kw) {
                keywords.push(kw);
            }
        }
    }

    let mut ranked: Vec<RankedProject> = PROJECTS
        .iter()
        .map(|project| {
            let matches = project
                .tags
                .iter()
                .filter(|tag| keywords.contains(tag))
                .count() as u32;
            RankedProject {
                slug: project.slug,
                score: project.base_weight + matches * 25,
            }
        })
        .collect();

    ranked.sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.slug.cmp(b.slug)));
    ranked
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn automatizacion_prioritizes_eor() {
        let ranked = rank_projects(&["automatizacion"]);
        assert_eq!(ranked[0].slug, "eor");
    }

    #[test]
    fn soporte_mdm_elevates_operativas_mdm() {
        let ranked = rank_projects(&["soporte"]);
        assert_eq!(ranked[0].slug, "operativas-mdm");
    }

    #[test]
    fn ux_prioritizes_base_and_dash() {
        let ranked = rank_projects(&["ux"]);
        let top_two: Vec<&str> = ranked.iter().take(2).map(|p| p.slug).collect();
        assert!(top_two.contains(&"base"));
        assert!(top_two.contains(&"dash"));
    }

    #[test]
    fn frontier_lens_combines_multiple_disciplines() {
        let ranked = rank_projects(&["logistica", "automatizacion"]);
        assert_eq!(ranked.len(), 4);
        assert!(ranked[0].score > ranked[3].score);
    }
}
