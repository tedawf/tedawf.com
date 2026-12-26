/**
 * A plain RJ45 plug, seen from the side and pointing right. It starts at 0,0
 * where the cable goes in, is 36 units long, and takes the colour of the
 * cable. The white body is outlined so it still shows on white.
 */
export default function Plug() {
  return (
    <>
      <path d="M0 -5 L10 -8 L10 8 L0 5 Z" fill="currentColor" />
      <rect x={10} y={-10} width={26} height={20} rx={2.5} fill="#fff" stroke="currentColor" strokeWidth={2} />
      <path
        d="M33 -10 L18 -15.5 L16 -14 L28 -10 Z"
        fill="#fff"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </>
  );
}
