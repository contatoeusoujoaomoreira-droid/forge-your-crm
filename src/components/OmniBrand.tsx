import logo from '@/assets/omni-mark.png.asset.json';

export default function OmniBrand({compact=false,className=''}:{compact?:boolean;className?:string}) {
  return <span className={`inline-flex items-center gap-2 min-w-0 ${className}`}>
    <img src={logo.url} alt="" className="h-8 w-10 shrink-0 object-contain" />
    {!compact&&<span className="text-foreground font-semibold whitespace-nowrap">Omni Builder <span className="text-primary text-xs">CRM</span></span>}
  </span>;
}