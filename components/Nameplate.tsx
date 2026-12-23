// Bespoke lettering based on Jawagar’s approved masthead, scaled to the viewport.
export default function Nameplate() {
  return (
    <h1 id="title">
      <span className="sr-only">Jawagar Vetrivel</span>
      <svg
        className="name"
        aria-hidden="true"
        viewBox="67 95 1536 412"
        preserveAspectRatio="none"
        fill="currentColor"
        fillRule="evenodd"
      >
        <path d="M178 101H256V386Q256 506 160 506Q67 506 67 392V326H142V403Q142 436 159 436Q178 436 178 399Z" />
        <path
          id="cap-a"
          d="M307 101H424L475 499H391L385 418H341L335 499H255ZM363 170L345 354H381Z"
        />
        <path d="M435 101H515L531 331L550 101H622L643 332L659 101H738L688 499H630L586 245L546 499H488Z" />
        <use href="#cap-a" x="498" />
        <path d="M1076 95Q1180 95 1180 210V246H1098V192Q1098 159 1079 159Q1061 159 1061 192V403Q1061 440 1080 440Q1100 440 1100 405V351H1075V286H1179V499H1129L1127 470Q1107 506 1062 506Q975 506 975 408V212Q975 95 1076 95Z" />
        <path d="M1230 101H1351L1397 499H1317L1311 418H1265L1259 499H1184ZM1288 170L1270 354H1306Z" />
        <path d="M1402 101H1508Q1600 101 1600 183V224Q1600 279 1547 290Q1603 302 1603 359V499H1518V364Q1518 325 1484 325V499H1402ZM1484 163V262Q1519 262 1519 224V197Q1519 163 1484 163Z" />
      </svg>
      <img className="signature" src="/signature.svg" alt="" />
    </h1>
  )
}
