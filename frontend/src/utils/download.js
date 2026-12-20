function generateBaseName(fileName) {
    const base = fileName.replace(/[\\/]+$/, "").split(/[\\/]/).pop()
    const dotIndex = base.lastIndexOf(".");
    const name = dotIndex > 0 ? base.slice(0, dotIndex) : base;
    return `${name}-review.md`
}

export default function downloadMarkdown(text, fileName) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = generateBaseName(fileName);
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 2000);
}