import { useState } from 'react';
import { toast } from 'react-toastify';
import { metalsApi } from '../../api';
import { showError } from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { Modal } from '../../components/common';
import { fmtKg } from '../../utils/format';

const TX = {
  uz: { title: "Metall turini o'chirish", text: (n) => `${n} o'chirilsinmi? U ro'yxatdan yo'qoladi, eski kirim va sotuvlari hisobotlarda saqlanib qoladi.`, stock: (n, q) => `${n} o'chirilmaydi: omborda ${q} bor. Avval uni soting yoki kirimini bekor qiling.`, ok: 'Tushunarli', no: "Yo'q, qolsin", yes: "Ha, o'chirish", done: "O'chirildi" },
  uzc: { title: 'Металл турини ўчириш', text: (n) => `${n} ўчирилсинми? У рўйхатдан йўқолади, эски кирим ва сотувлари ҳисоботларда сақланиб қолади.`, stock: (n, q) => `${n} ўчирилмайди: омборда ${q} бор. Аввал уни сотинг ёки киримини бекор қилинг.`, ok: 'Тушунарли', no: 'Йўқ, қолсин', yes: 'Ҳа, ўчириш', done: 'Ўчирилди' },
  ru: { title: 'Удалить тип металла', text: (n) => `Удалить «${n}»? Он исчезнет из списка, прежние приходы и продажи останутся в отчётах.`, stock: (n, q) => `«${n}» нельзя удалить: на складе ${q}. Сначала продайте остаток или отмените приход.`, ok: 'Понятно', no: 'Нет, оставить', yes: 'Да, удалить', done: 'Удалено' },
};

export default function DeleteMetal({ metal, onClose, onDeleted }) {
  const { lang } = useSettings();
  const x = TX[lang] || TX.uz;
  const [busy, setBusy] = useState(false);
  const inStock = Number(metal?.currentStock) > 0;
  const remove = async () => {
    setBusy(true);
    try {
      await metalsApi.remove(metal.id);
      toast.success(x.done);
      onClose();
      onDeleted();
    } catch (e) { showError(e); } finally { setBusy(false); }
  };
  return (
    <Modal open={!!metal} title={x.title} onClose={onClose} size="max-w-sm">
      <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">{metal && (inStock ? x.stock(metal.name, fmtKg(metal.currentStock)) : x.text(metal.name))}</p>
      {inStock ? <button type="button" className="btn-secondary w-full !py-2.5" onClick={onClose}>{x.ok}</button> : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary !py-2.5" onClick={onClose}>{x.no}</button>
          <button type="button" className="btn-danger !py-2.5" disabled={busy} onClick={remove}>{x.yes}</button>
        </div>
      )}
    </Modal>
  );
}
