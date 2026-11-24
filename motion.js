// ============================================================
// スクロールして、画面に入ったものを、ふわっと表示する（第10回）
// ・ライブラリは使わない（素の JavaScript だけ）
// ・動かすのは、class="reveal" を付けた部品だけ
// ・見た目（最初は透明 → 表示）は、style.css に書いてある。
//   ここでは「画面に入ったら、is-visible というクラスを足す」ことだけをする
// ============================================================

// OSの「動きを減らす」設定が、ONかどうか
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 「動きを減らす」設定の人と、IntersectionObserver が使えない古いブラウザでは、何もしない。
// html に js クラスを付けないので、部品は、最初から、ふつうに表示される
if (!reduceMotion && 'IntersectionObserver' in window) {

  // html に js クラスを付ける。CSSは「.js .reveal」のときだけ、最初に隠す。
  // こうすると、JavaScript が動かないときも、文章や写真が、隠れたままにならない
  document.documentElement.classList.add('js');

  // ① 動かす相手（class="reveal" の部品）を、全部、見つける
  const targets = document.querySelectorAll('.reveal');

  // ② 「画面に入ったとき」に、③ is-visible クラスを足す
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');   // CSSの見た目を、切り替える
        observer.unobserve(entry.target);           // 1回表示したら、見張りをやめる（何度も動かさない）
      }
    });
  }, {
    threshold: 0.15   // 部品の15%が、画面に入ったら、表示を始める
  });

  targets.forEach(function (target) {
    observer.observe(target);
  });
}
