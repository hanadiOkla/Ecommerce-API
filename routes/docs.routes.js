import express from "express";
import openapiSpec from "../docs/openapi.js";

const router = express.Router();

// The spec as JSON (Swagger UI reads it from here)
router.get("/openapi.json", (req, res) => {
  res.status(200).json(openapiSpec);
});

// Swagger UI page. Loaded from a CDN so it works on Vercel without static files
router.get("/", (req, res) => {
  res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Ecommerce API Docs</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: "/api-docs/openapi.json",
      dom_id: "#swagger-ui",
      persistAuthorization: true,
    });
  </script>
</body>
</html>`);
});

export default router;
