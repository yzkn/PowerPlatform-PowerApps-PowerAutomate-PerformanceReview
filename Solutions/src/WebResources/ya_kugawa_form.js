// 査定のフォーム: 確定した査定は、ReviewStatus 以外の列を編集できないようにする
var KugawaForm = window.KugawaForm || {};
(function () {
  "use strict";
  var CONFIRMED = 100000001;
  // 常に読み取り専用の列
  var READ_ONLY = ["ya_accessresult"];

  function lock(form) {
    var status = form.getAttribute("ya_reviewstatus");
    var confirmed = !!status && status.getValue() === CONFIRMED;
    form.ui.controls.forEach(function (control) {
      var name = control.getName();
      if (typeof control.setDisabled !== "function" || READ_ONLY.indexOf(name) >= 0 || name.indexOf("header_") === 0) return;
      control.setDisabled(confirmed && name !== "ya_reviewstatus");
    });
    if (confirmed) form.ui.setFormNotification("確定した査定です。編集するには、人事の担当者が ReviewStatus を [下書き] に変更してください。", "INFO", "confirmed");
    else form.ui.clearFormNotification("confirmed");
  }

  KugawaForm.onLoad = function (context) {
    var form = context.getFormContext();
    // フォームの種類が「更新」(2) のときだけ制御する。書き込めない利用者には、読み取り専用で表示される
    if (form.ui.getFormType() !== 2) return;
    var saved = form.getAttribute("ya_reviewstatus");
    lock(form);
    if (saved) form.data.entity.addOnPostSave(function () { lock(form); });
  };
})();
