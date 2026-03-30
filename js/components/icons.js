function icon(name, size = 20) {
    const lucideName = name.replace(/([a-zA-Z])(?=[A-Z])/g, '$1-').toLowerCase();
    return `<i data-lucide="${lucideName}" width="${size}" height="${size}" stroke-width="1.8"></i>`;
}
