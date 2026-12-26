export function Availability({ available }: { available: boolean }) {
  return (
    <p className={`flex items-center gap-2 font-semibold ${available ? 'text-go' : 'text-stop'}`}>
      <span aria-hidden className={`size-3 ${available ? 'rounded-full bg-go' : 'bg-stop'}`} />
      {available ? 'Available to book' : 'Closed for maintenance'}
    </p>
  );
}
