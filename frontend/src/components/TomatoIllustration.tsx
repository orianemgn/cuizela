export function TomatoIllustration() {
  return (
    <svg
      className="tomato-illustration"
      viewBox="0 0 300 300"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Tomato body */}
      <path
        d="
          M 150 70
          C 105 48, 45 76, 35 135
          C 10 205, 65 270, 145 275
          C 225 284, 292 230, 279 150
          C 272 90, 215 54, 150 70
          Z
        "
        fill="#F0442D"
      />

      {/* Tomato leaves */}
      <path
        d="
          M 149 83
          C 125 55, 110 35, 101 10
          C 139 28, 152 48, 156 66

          C 174 31, 194 19, 215 14
          C 205 44, 188 63, 170 76

          C 204 66, 227 72, 246 88
          C 213 99, 185 97, 161 87

          C 133 109, 105 113, 79 105
          C 99 84, 125 75, 149 83
          Z
        "
        fill="#211D27"
      />

      {/* Highlights */}
      <path
        d="M 75 153 C 80 125, 97 108, 116 101"
        stroke="#FFC0A3"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />

      <path
        d="M 90 177 L 82 195"
        stroke="#FFC0A3"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
}
