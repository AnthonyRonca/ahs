export function LocalMap() {
  return (
    <svg viewBox="0 0 500 460" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="blocks" width="63" height="54" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H63V54H0ZM0 16H63M39 0V54M0 35H63M14 16V35M26 35V54M55 0V16"
            fill="none"
            stroke="#b6996b"
            strokeWidth="1.15"
          />
        </pattern>
        <pattern id="streets" width="125" height="108" patternUnits="userSpaceOnUse">
          <path d="M0 0H125V108H0Z" fill="none" stroke="#f7ecd9" strokeWidth="6" />
        </pattern>
      </defs>
      <rect width="500" height="460" fill="url(#blocks)" opacity=".52" />
      <rect width="500" height="460" fill="url(#streets)" />
      <g fill="none" stroke="#b79b6c" strokeWidth="4.3">
        <path d="M-20 178H275C314 178 339 135 385 120L515 74M43-6C47 111 31 162 52 236S129 377 197 377H350Q374 377 393 360L465 287V202M222-10Q276 114 274 170T289 331L345 475M329-6L336 127Q339 194 360 239L517 402M-20 44L144 43Q184 44 208 66L276 145" />
        <path
          d="M-20 267H282L461 264M117 2V262Q120 306 184 305H282M352 218L460 108M171 465V376M461 288L520 228"
          strokeWidth="2"
        />
      </g>
      <text x="300" y="206">
        LAS VEGAS
      </text>
    </svg>
  );
}
