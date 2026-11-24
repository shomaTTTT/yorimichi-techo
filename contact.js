// ============================================================
// お問い合わせフォームの、入力チェックと、確認の表示（第10回）
// ・ライブラリは使わない（素の JavaScript だけ）
// ・入力した内容は、どこにも送らない（画面に表示するだけ）
// ・入力を画面に出すときは、必ず textContent を使う
//   （HTMLとして入れると、入力の中のタグが動いてしまい、危険なため）
// ============================================================

// ① 動かす相手（フォームと、確認を表示する場所）を、見つける
const form = document.getElementById('contact-form');
const confirmBox = document.getElementById('confirm');
const confirmList = document.getElementById('confirm-list');

// フォームが無いページで読み込まれても、エラーで止まらないようにする
if (form && confirmBox && confirmList) {

  // ブラウザ標準の吹き出しのエラーを止めて、自分で書いたエラーの文を出す。
  // HTMLに直接 novalidate を書かず、ここで付ける理由：
  // JavaScript が動かないときは、ブラウザ標準のチェック（required など）が、そのまま働くようにするため
  form.noValidate = true;

  // チェックする欄の一覧。check は「間違いがあれば、エラーの文を返す。正しければ、空の文字を返す」
  const fields = [
    {
      id: 'name',
      label: 'お名前',
      check: function (input) {
        if (input.value.trim() === '') {
          return 'お名前を、入力してください（ニックネームでも、かまいません）。';
        }
        return '';
      }
    },
    {
      id: 'email',
      label: 'メールアドレス',
      check: function (input) {
        if (input.value.trim() === '') {
          return 'メールアドレスを、入力してください。';
        }
        // typeMismatch：type="email" の欄で、メールの形になっていないとき、true になる
        if (input.validity.typeMismatch) {
          return 'メールアドレスの形で、入力してください（例：name@example.com）。';
        }
        return '';
      }
    },
    {
      id: 'message',
      label: 'お問い合わせの内容',
      check: function (input) {
        const length = input.value.trim().length;
        if (length === 0) {
          return 'お問い合わせの内容を、入力してください。';
        }
        if (length < 10) {
          return '10文字以上で、入力してください（いま ' + length + ' 文字。あと ' + (10 - length) + ' 文字）。';
        }
        if (length > 500) {
          return '500文字までで、入力してください（いま ' + length + ' 文字）。';
        }
        return '';
      }
    },
    {
      id: 'agree',
      label: '同意',
      check: function (input) {
        if (!input.checked) {
          return '同意のチェックを、入れてください。';
        }
        return '';
      }
    }
  ];

  // 1つの欄を調べて、エラーの文を、欄のすぐ下に出す（正しければ、消す）。
  // 戻り値：正しければ true、間違っていれば false
  function validateField(field) {
    const input = document.getElementById(field.id);
    const errorArea = document.getElementById(field.id + '-error');
    if (!input || !errorArea) {
      return true;
    }
    const message = field.check(input);
    errorArea.textContent = message;                       // 文字として入れる
    if (message === '') {
      input.removeAttribute('aria-invalid');               // 「間違い」の印を外す（CSSで、赤い枠が消える）
      return true;
    }
    input.setAttribute('aria-invalid', 'true');            // 「間違い」の印を付ける（CSSで、枠が赤くなる）
    return false;
  }

  // 確認の表示に、1行（項目名と、入力した内容）を足す
  function addConfirmRow(labelText, valueText) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = labelText;
    dd.textContent = valueText;                            // 入力は、必ず「文字として」入れる
    confirmList.appendChild(dt);
    confirmList.appendChild(dd);
  }

  // ② 「確認する」ボタンが押されたとき（フォームを送ろうとしたとき）に、③ することを決める
  form.addEventListener('submit', function (event) {
    event.preventDefault();                                // 実際の送信（ページの切り替え）は、しない

    // 全部の欄を調べる。最初に見つかった、間違いの欄を、覚えておく
    let firstInvalid = null;
    fields.forEach(function (field) {
      const isValid = validateField(field);
      if (!isValid && firstInvalid === null) {
        firstInvalid = document.getElementById(field.id);
      }
    });

    // 間違いがあるとき：確認の表示を隠して、最初の間違いの欄に、カーソルを移す
    if (firstInvalid !== null) {
      confirmBox.hidden = true;
      firstInvalid.focus();
      return;
    }

    // 全部正しいとき：入力した内容を、画面に表示する（送信はしない）
    while (confirmList.firstChild) {                       // 前の表示が残っていたら、先に消す
      confirmList.removeChild(confirmList.firstChild);
    }
    addConfirmRow('お名前', document.getElementById('name').value.trim());
    addConfirmRow('メールアドレス', document.getElementById('email').value.trim());
    addConfirmRow('ご用件', document.getElementById('topic').value);
    addConfirmRow('お問い合わせの内容', document.getElementById('message').value.trim());

    confirmBox.hidden = false;
    confirmBox.focus();                                    // 確認の表示へ移動する（読み上げソフトにも、伝わる）
  });

  // 入力を直したら、その欄のエラーを、すぐに調べ直す（エラーが出ている欄だけ）
  fields.forEach(function (field) {
    const input = document.getElementById(field.id);
    if (!input) {
      return;
    }
    const eventName = (input.type === 'checkbox') ? 'change' : 'input';
    input.addEventListener(eventName, function () {
      if (input.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });
}
