// Makes a chosen file ready to send: pictures are made smaller, PDFs go as they are.
const MAX_PDF = 3000000;
const MAX_SIDE = 1800;

const toBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
});

const shrink = async (file) => {
    const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
};

export const prepareFile = async ({ kind, file }) => {
    if (file.type === 'application/pdf') {
        if (file.size > MAX_PDF) throw new Error(`"${file.name}" is larger than 3 MB. Please choose a smaller PDF or a photo.`);
        return { kind, type: 'application/pdf', data: await toBase64(file) };
    }
    let picture = null;
    try {
        picture = await shrink(file);
    } catch { /* not a picture this browser can read */ }
    if (!picture) throw new Error(`"${file.name}" cannot be used. Please choose a JPG, PNG or PDF file.`);
    return { kind, type: 'image/jpeg', data: await toBase64(picture) };
};

// { label: File | FileList | File[] } -> [{ kind, file }]
export const listFiles = (chosen) => Object.entries(chosen).flatMap(([kind, value]) => {
    const files = value instanceof File ? [value] : Array.from(value || []).filter((f) => f instanceof File);
    return files.map((file, i) => ({ kind: files.length > 1 ? `${kind} ${i + 1}` : kind, file }));
});
