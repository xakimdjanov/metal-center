const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ў: 'o', ф: 'f', х: 'x', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'i', э: 'e', ю: 'yu', я: 'ya' };

// Bir martalik parol: ism + 4 ta raqam, masalan karimjon4827
export const passwordFor = (name) => {
  const first = String(name || '').trim().toLowerCase().split(/\s+/)[0];
  const latin = [...first].map((c) => CYR[c] ?? c).join('').replace(/[^a-z]/g, '').slice(0, 20);
  const digits = 1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
  return `${latin.length >= 2 ? latin : 'user'}${digits}`;
};
