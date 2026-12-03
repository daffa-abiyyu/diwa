import Image from "next/image";

const flagClass = "inline-block h-3 w-[18px] shrink-0 rounded-sm border border-outline";

export function UKFlag() {
  return <Image src="/images/flags/gb.svg" alt="" width={18} height={12} aria-hidden="true" unoptimized className={flagClass} />;
}

export function IDFlag() {
  return <Image src="/images/flags/id.svg" alt="" width={18} height={12} aria-hidden="true" unoptimized className={flagClass} />;
}
