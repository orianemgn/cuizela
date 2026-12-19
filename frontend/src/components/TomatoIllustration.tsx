export function TomatoIllustration() {
  return (
    <svg
      className="tomato-illustration"
      viewBox="0 0 280 250"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of a tomato"
    >
      {/* Tomato body */}
      <path
        d="M37 99 C24 55 65 34 106 48
           C130 27 162 33 181 47
           C230 29 261 68 242 110
           C270 151 232 199 177 204
           C145 223 109 211 93 204
           C49 214 12 168 37 99Z"
        fill="#F04C36"
      />

      {/* Tomato leaves */}
      <path
        d="M133 53 C111 41 98 37 87 40
           C96 56 113 69 132 72
           C114 74 97 89 87 109
           C111 101 129 88 140 74
           C155 91 169 99 193 102
           C185 82 166 69 149 64
           C169 58 186 48 195 33
           C174 35 154 42 143 57
           C146 34 144 20 139 8
           C131 25 128 40 133 53Z"
        fill="#283A2C"
      />

      {/* Shine */}
      <path
        d="M63 125 Q50 145 70 160"
        fill="none"
        stroke="#FFB5A0"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
}
