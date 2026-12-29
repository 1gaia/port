// A shared illustration for the project card, project page and game selector.
// The five visible paths are also the hit areas, so labels stay aligned at every size.
customElements.define('brain-map', class extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    this.innerHTML = `<svg class="atlas" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 480" fill="none" stroke="#20365b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <ellipse cx="343" cy="433" rx="172" ry="12" fill="#bed4fa" opacity=".58" stroke="none"/>
      <g stroke-width="3.5">
        <path d="M86 130q-1-21-16-21 15-1 16-22 2 20 17 22-16 1-17 21Z" fill="#ffda58"/>
        <path d="M551 83q-2-16-13-17 12-2 13-18 1 17 13 18-11 0-13 17Z" fill="#fff"/>
        <path d="M611 326q-2-23-20-24 18-2 20-23 1 22 18 23-16 2-18 24Z" fill="#ffda58"/>
        <circle cx="570" cy="377" r="7" fill="#ff998a"/><circle cx="147" cy="364" r="6" fill="#91d9c5"/>
        <circle cx="597" cy="161" r="6" fill="#fff"/><circle cx="203" cy="60" r="6" fill="#fff"/>
        <path d="m117 324-26 10m39 10-13 14M575 135l21-16m-30-2 6-17M305 37l-6-15m23 15 5-12" stroke="#618ae6" stroke-width="6"/>
        <path d="M55 218c-17 12-17 32 4 33 15 1 19-16 3-13-19 3-16 33 10 40M454 402c27 16 62 7 78-15" stroke="#85a9ee" stroke-dasharray="3 10" stroke-width="5"/>
      </g>
      <g data-area="cerebellum">
        <path fill="#72d6bd" d="M315 312Q357 266 446 275L505 309C549 313 547 354 526 362Q522 383 492 382Q475 401 441 388L454 405Q458 415 443 416L411 417Q401 416 395 405L371 372Q349 367 342 350Q316 345 315 312Z"/>
        <path stroke="#329e8d" stroke-width="4" d="M370 329q-1 18 21 22 9 13 30 12M447 373q18 7 33-4m11-9q21 5 28-15M399 375l14 21"/>
        <path d="M503 328q16 1 19 7" stroke="#c4fff1" stroke-width="8"/>
        <path fill="#fff3b5" d="m454 307-26 33h18l-7 26 33-38h-20l10-21Z" stroke-width="4"/>
      </g>
      <g data-area="frontal">
        <path d="M234 315Q190 331 156 309Q117 311 110 280Q81 263 99 230Q85 193 114 174Q110 147 146 134Q149 100 194 95Q213 66 252 73Q277 49 315 64Q345 54 366 77L354 137 335 227Z" fill="#ff988c"/>
        <path d="M110 280q3-27 29-27m-11-44q-7-24 19-36 4-24 32-26 0-21 24-26m23-26q34-14 47 6 16-12 35-5m-35 5 2 21m55 42q-16 13-14 34m-142 72q13 23 44 18m-15-18q6 16 26 11" stroke="#dc605d" stroke-width="5"/>
        <path d="M162 135q3-18 28-23m15-4 11-9m66-21q16-6 29-1" stroke="#ffd7cd" stroke-width="9"/>
        <path d="M143 237q7 8 16 4m128-82q10-8 12-21" stroke="#dc605d" stroke-width="5"/>
        <g transform="translate(230 208)">
          <ellipse cx="-53" cy="8" rx="17" ry="9" fill="#f56a74" stroke="none"/><ellipse cx="53" cy="8" rx="17" ry="9" fill="#f56a74" stroke="none"/>
          <g fill="#20365b" stroke="none"><ellipse cx="-37" cy="-8" rx="8" ry="13"/><ellipse cx="37" cy="-8" rx="8" ry="13"/></g>
          <path d="M-13 3q13 21 26 0" stroke-width="6"/>
        </g>
      </g>
      <g data-area="parietal">
        <path fill="#ffda69" d="M317 227Q309 205 321 179C314 143 348 129 343 106Q343 82 366 77Q390 63 413 82Q443 77 463 100Q491 100 502 130Q532 136 529 172L500 240 409 250Z"/>
        <path d="M361 151q12-21 6-38m95-13q-18 4-18 24m56 36q-15-21-31-12m17 49q-19 2-23 16m-92-11q15-1 20-18" stroke="#e1a336" stroke-width="5"/>
        <path d="M363 103q11-20 34-12m14 5q12-2 22 2" stroke="#fff1be" stroke-width="8"/>
        <path d="m422 126 11 22 23 4-17 17 5 24-22-12-21 12 4-24-17-17 23-4Z" fill="#fff" stroke-width="4.5"/>
      </g>
      <g data-area="occipital">
        <path fill="#89c4ff" d="M464 234C489 222 485 169 529 172Q559 171 561 205Q586 224 574 250Q591 279 567 298Q568 328 536 330Q496 334 456 303Z"/>
        <path d="M554 248q15 16 1 31M501 301q14 12 35 5" stroke="#478cdc"/>
        <path d="M512 199q14-20 28-9" stroke="#d6edff" stroke-width="8"/>
        <circle cx="514" cy="239" r="12" fill="#fff" stroke-width="4"/>
        <path d="m535 246 16 27h-32Z" fill="#fff" stroke-width="4"/>
      </g>
      <g data-area="temporal">
        <path fill="#b7a5f8" d="M216 296C220 264 246 245 272 245Q299 220 332 221Q358 200 386 213Q421 200 446 224Q480 224 484 255Q497 283 471 299Q466 317 433 316Q418 331 388 326C333 326 303 372 259 349Q237 349 227 331Q210 321 216 296Z"/>
        <path stroke="#8368d3" d="M248 311q1-15 15-17m58 25q-20 15-37 6m160-74q12 7 11 22m-67 29q19 5 34-6"/>
        <path d="M244 278q7-14 27-16m15-5q7-11 26-12" stroke="#e4dcff" stroke-width="8"/>
        <path d="M325 253q0-12 12-12h40q13 0 13 13v16q0 12-13 12h-21l-16 13v-13q-15 0-15-12Z" fill="white" stroke-width="4"/>
        <path d="M343 262h1m12 0h1m12 0h1" stroke-width="6"/>
      </g>
    </svg>`;
  }
});
