// ... resto da configuração padrão do Next.js que já está no arquivo ...

  // Regras do CORE: puro TS (sem importar de shared, app ou react/componentes)
  {
    files: ["**/core/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/shared/*", "../shared/*", "**/shared/**"],
              message: "Core não pode importar de Shared.",
            },
            {
              group: ["@/app/*", "../app/*", "**/app/**"],
              message: "Core não pode importar de App (páginas/componentes).",
            },
            {
              group: ["react", "react-dom"],
              message: "Core não deve conter componentes React (mantenha apenas entities, resources e services).",
            },
          ],
        },
      ],
    },
  },

  // Regras do SHARED: apenas UI/utilitários reutilizáveis (sem importar de core ou app)
  {
    files: ["**/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/core/*", "../core/*", "**/core/**"],
              message: "Shared não pode importar de Core.",
            },
            {
              group: ["@/app/*", "../app/*", "**/app/**"],
              message: "Shared não pode importar de App.",
            },
          ],
        },
      ],
    },
  },