import Image from "next/image";
import { wedding } from "@/lib/wedding";
import { Card } from "../card";
import { CopyButton } from "../copy-button";
import { Corner, Divider } from "../ornament";

/** Payment cards alternate between these two, so the couple's accounts are easy to tell apart. */
const looks = [
  {
    card: "bg-[linear-gradient(125deg,#8a2540,#5a1024_55%,#38091a)] text-ivory sm:mr-auto",
    ornament: "text-gold! opacity-45",
    detail: "text-blush",
    button: "border-gold bg-gold text-burgundy-deep hover:bg-ivory",
  },
  {
    card: "bg-[linear-gradient(125deg,#f3dfb9,#e0bd88_60%,#cfa66c)] text-burgundy-deep sm:ml-auto",
    ornament: "text-burgundy! opacity-35",
    detail: "text-[#5c3a1c]",
    button: "border-burgundy bg-burgundy text-ivory hover:bg-burgundy-deep",
  },
];

/** 1234567890 becomes "1234 5678 90". Only for reading: the button copies the plain number. */
const grouped = (number: string) => number.replace(/(.{4})(?=.)/g, "$1 ");

export function Gifts() {
  const { accounts, qrisImage, shipping } = wedding.gifts;
  return (
    <Card title="Tanda kasih">
      <p className="mx-auto mb-10 max-w-md text-center">
        Doa restu Anda sudah lebih dari cukup. Jika ingin mengirim tanda kasih, Anda bisa
        menggunakan pilihan berikut.
      </p>

      <ul className="-mx-2 space-y-5 sm:mx-0">
        {accounts.map((account, index) => {
          const look = looks[index % looks.length];
          return (
            <li key={account.number} data-reveal className="relative">
              <div
                className={`relative flex aspect-[1.586] w-full max-w-[25rem] flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-[0_1rem_2.5rem_rgb(56_9_26/0.35)] max-sm:mx-auto sm:p-7 ${look.card}`}
              >
                <Corner className={`-top-3 -right-3 w-36! -scale-x-100 sm:w-56! ${look.ornament}`} />
                <p className="relative font-display text-2xl leading-tight sm:text-3xl">{account.provider}</p>
                <div className="relative">
                  <p className="text-[clamp(1.25rem,6.2vw,1.75rem)] leading-tight font-medium whitespace-nowrap lining-nums tabular-nums">
                    {grouped(account.number)}
                  </p>
                  <div className="mt-3 flex items-end justify-between gap-3 sm:mt-5">
                    <p className="min-w-0 leading-snug [overflow-wrap:anywhere]">
                      <span className={`block text-sm ${look.detail}`}>Atas nama</span>
                      {account.holder}
                    </p>
                    <CopyButton
                      text={account.number}
                      label="Salin"
                      ariaLabel={`Salin nomor ${account.provider}`}
                      className={`btn shrink-0 px-4 ${look.button}`}
                    />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {qrisImage && (
        <figure data-reveal className="mx-auto mt-12 w-fit rounded-2xl border border-[#b98f55]/60 bg-white p-5 text-center">
          <Image src={qrisImage} alt="Kode QRIS" width={280} height={280} />
          <figcaption className="mt-3 text-muted">Pindai dengan aplikasi bank atau e-wallet</figcaption>
        </figure>
      )}

      {shipping && (
        <div data-reveal className="mt-14">
          <h3 className="text-center font-display text-3xl text-burgundy">Kirim kado</h3>
          {/* A parcel label: tape-like dashed edge, with a postage stamp in the corner. */}
          <div className="relative -mx-2 mt-6 bg-[#f4e6cf] p-2 shadow-[0_0.75rem_2rem_rgb(56_9_26/0.18)] sm:mx-0">
            <div className="flex items-start justify-between gap-4 border border-dashed border-[#a97c42] p-5 sm:p-7">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-sm text-[#6b4a22]">Kepada</p>
                <p className="mt-1 font-display text-2xl leading-tight text-burgundy">{shipping.recipient}</p>
                <p className="mt-2 mb-5 max-w-64 leading-relaxed">{shipping.address}</p>
                <CopyButton
                  text={`${shipping.recipient}\n${shipping.address}`}
                  label="Salin alamat"
                  className="btn btn-solid px-4 whitespace-nowrap"
                />
              </div>
              <div aria-hidden className="stamp w-20 shrink-0 rotate-3 bg-paper p-2 sm:w-28">
                <div className="flex aspect-[4/5] items-center overflow-hidden bg-burgundy">
                  <Divider className="w-[460%]! max-w-none shrink-0 -translate-x-[39.1%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
