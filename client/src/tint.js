// Cuts the product out of its background (works best on a plain background) so the card colour shows behind it.
// mode "keep" leaves the photo untouched. Any other mode (including older saved "light"/"dark") cuts out.
export const tint = (src, col, mode) =>
  new Promise((res) => {
    const im = new Image();
    im.onerror = () => res(src);
    im.onload = () => {
      const sc = Math.min(1, 700 / Math.max(im.width, im.height));
      const w = Math.round(im.width * sc), h = Math.round(im.height * sc);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(im, 0, 0, w, h);
      if (mode === "keep") return res(c.toDataURL("image/png"));
      const d = x.getImageData(0, 0, w, h), p = d.data;
      if (p[3] < 200) return res(src); // already a transparent cut-out

      // background colour = average of the border pixels
      let r = 0, g = 0, b = 0, n = 0;
      const add = (i) => { r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; };
      for (let i = 0; i < w; i++) { add(i * 4); add(((h - 1) * w + i) * 4); }
      for (let j = 0; j < h; j++) { add(j * w * 4); add((j * w + w - 1) * 4); }
      r /= n; g /= n; b /= n;
      const dist = (i) => Math.hypot(p[i] - r, p[i + 1] - g, p[i + 2] - b);

      // flood-fill inwards from the border, making background-like pixels transparent
      const LO = 32, HI = 62, seen = new Uint8Array(w * h), stack = [];
      const push = (k) => { if (!seen[k] && dist(k * 4) < HI) { seen[k] = 1; stack.push(k); } };
      for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
      for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
      while (stack.length) {
        const k = stack.pop(), xx = k % w, dd = dist(k * 4);
        p[k * 4 + 3] = dd < LO ? 0 : Math.round((255 * (dd - LO)) / (HI - LO));
        if (xx > 0) push(k - 1);
        if (xx < w - 1) push(k + 1);
        if (k >= w) push(k - w);
        if (k < w * (h - 1)) push(k + w);
      }
      x.putImageData(d, 0, 0);

      // crop to the product
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let k = 0; k < w * h; k++) {
        if (p[k * 4 + 3] > 20) {
          const xx = k % w, yy = (k / w) | 0;
          if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
        }
      }
      if (x1 <= x0 || y1 <= y0) return res(src); // nothing left, so keep the original
      const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext("2d").drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      res(o.toDataURL("image/png"));
    };
    im.src = src;
  });

// Shrinks an uploaded file to a small webp data URL before sending it to the API.
export const shrink = (file) =>
  new Promise((res) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"), s = Math.min(1, 800 / Math.max(im.width, im.height));
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/webp", 0.85));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
