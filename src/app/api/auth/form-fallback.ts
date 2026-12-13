type FormFallbackOptions = {
  title: string;
  message: string;
  href: string;
  linkText: string;
  status: number;
  headers?: Headers;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export function formFallbackResponse({
  title,
  message,
  href,
  linkText,
  status,
  headers: responseHeaders,
}: FormFallbackOptions) {
  const headers = new Headers(responseHeaders);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Cache-Control", "no-store");

  return new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} | Switch Mantra</title>
    <style>
      body{margin:0;padding:24px;background:#f5f7fb;color:#1c2340;font:16px Arial,sans-serif}
      main{max-width:520px;margin:10vh auto;padding:36px;border:1px solid #e4e8f3;border-radius:16px;background:#fff}
      h1{margin-top:0;font-size:24px}
      p{color:#596381;line-height:1.6}
      a{display:inline-block;margin-top:12px;color:#315ff4;font-weight:700}
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(message)}</p>
      <a href="${escapeHtml(href)}">${escapeHtml(linkText)}</a>
    </main>
  </body>
</html>`,
    { status, headers },
  );
}
