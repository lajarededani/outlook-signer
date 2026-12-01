/* Signer : pose la signature de Dani et passe son texte en Aptos 12.
   Bouton du complément Outlook (fenêtre de rédaction). */
(function () {
  "use strict";

  var BODY_STYLE = "font-family:Aptos,Calibri,Arial,Helvetica,sans-serif;font-size:12pt;color:#000000";
  var SIG_STYLE = "margin:0;font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#000000";
  var LOGO = "signer-logo.png";
  var BANNER = "signer-banner.png";
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^\/]*$/, "") : "";
  })();

  function line(html) { return '<div style="' + SIG_STYLE + '">' + html + "</div>"; }

  function signatureHtml(inline) {
    var logo = inline ? "cid:" + LOGO : BASE + "logo.png";
    var banner = inline ? "cid:" + BANNER : BASE + "banner.png";
    var offices = [
      ["France ", "102 Avenue des Champs-Elysées, 75008 – Paris"],
      ["Italy (HQ)", "Via Filippo Turati, 29 – 20121, Milano"],
      ["Spain ", "Carrer Girona, 134, 08037 – Barcelona"],
      ["Monaco", "7 Avenue Saint-Michel, 98000 – MC Principauté de Monaco"],
      ["Luxembourg", "262 Route d’Esch 1471 Cessange - Luxembourg"],
      ["UAE ", "Dubai Investment Park 1, Near Green Community – Dubai"],
      ["UAE ", "Khalifa Bin Zayed The First, ADNIC Building, 6th Floor, Office no 623 - Abu Dhabi"],
      ["KSA ", "Hamra Street, Near 2nd Ring Road – Riyadh"],
      ["KWT", "Mubarak Al Kabeer Street, Mubarak Al Kabeer Tower, Floor 10, Qibla, Kuwait City - Kuwait"]
    ];
    var h = '<div id="signer-sig">';
    h += line("<b>Dani El Hajjar</b>");
    h += line("Responsable d'agence Monaco");
    h += line('<a href="mailto:d.elhajjar@acrobaticagroup.com">d.elhajjar@acrobaticagroup.com</a>');
    h += line("+33 6 28 12 69 31");
    h += line('<a href="http://www.acrobatica.mc">www.acrobatica.mc</a>');
    h += line("&nbsp;");
    h += line('<img src="' + logo + '" alt="Acrobatica" width="200" height="36" style="width:200px;height:36px">');
    h += line("&nbsp;");
    h += line("<b>Agence Monaco</b>");
    h += line("17 Rue des Roses, 98000 Monaco");
    h += line("&nbsp;");
    offices.forEach(function (o) { h += line("<b>" + o[0] + "</b> - " + o[1]); });
    h += line("&nbsp;");
    h += line('<img src="' + banner + '" alt="Acrobatica | EdiliziAcrobatica" width="390" height="33" style="width:390px;height:33px">');
    h += line("&nbsp;");
    h += '<div style="' + SIG_STYLE.replace("#000000", "rgb(46,125,50)") + '">🌿 Please consider the environment and do not print this e-mail or attachments unless is absolutely necessary.</div>';
    return h + "</div>";
  }

  var QUOTE_SEL = [
    "#appendonsend", "#divRplyFwdMsg", "[id^='divRplyFwdMsg']", "[id$='divRplyFwdMsg']",
    "#mail-editor-reference-message-container", "#x_divRplyFwdMsg",
    ".gmail_quote", "blockquote", "#ms-outlook-mobile-reference-message"
  ].join(",");
  var SIG_SEL = "#signer-sig, #Signature, [id='Signature'], #ms-outlook-mobile-signature, [id^='Signature'], [id*='signature' i]";

  function topChild(root, el) {
    while (el && el.parentNode && el.parentNode !== root) el = el.parentNode;
    return el && el.parentNode === root ? el : null;
  }

  function isEmpty(el) {
    if (el.nodeType === 3) return !el.textContent.replace(/[\s ​]/g, "");
    if (el.nodeType !== 1) return true;
    if (el.querySelector && el.querySelector("img,table")) return false;
    return !el.textContent.replace(/[\s ​]/g, "");
  }

  function rewrite(html, inline) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var body = doc.body;

    // 1) Séparer le texte de Dani du fil cité (réponse / transfert)
    var mark = body.querySelector(QUOTE_SEL);
    var hr = null;
    body.querySelectorAll("hr").forEach(function (h) { if (!hr) hr = h; });
    var cut = topChild(body, mark);
    var cutHr = topChild(body, hr);
    if (cutHr && (!cut || (cutHr.compareDocumentPosition(cut) & 4))) cut = cutHr;

    var own = doc.createElement("div");
    while (body.firstChild && body.firstChild !== cut) own.appendChild(body.firstChild);

    // 2) Retirer toute signature déjà présente (Outlook, Edward, ou un clic précédent)
    own.querySelectorAll(SIG_SEL).forEach(function (s) { s.remove(); });
    own.querySelectorAll("table,p,div").forEach(function (el) {
      if (!own.contains(el)) return;
      var t = el.textContent || "";
      if (/Dani EL HAJJAR/i.test(t) && /(Responsable d.agence|\+33 6 28 12 69 31)/.test(t) && t.length < 400) el.remove();
    });

    // 3) Nettoyer les lignes vides de fin
    while (own.lastChild && isEmpty(own.lastChild)) own.removeChild(own.lastChild);

    // 4) Police Aptos 12 sur le texte de Dani
    own.querySelectorAll("*").forEach(function (el) {
      if (el.tagName === "FONT") { el.removeAttribute("face"); el.removeAttribute("size"); el.removeAttribute("color"); }
      if (el.style) { el.style.fontFamily = ""; el.style.fontSize = ""; if (el.tagName !== "A") el.style.color = ""; }
      if (el.tagName === "P") { el.style.margin = "0"; }
    });
    own.querySelectorAll("p").forEach(function (p) {
      // les <p> d'Edward : un paragraphe = un bloc + une ligne vide, comme dans Outlook
      // (converti en <div> pour qu'un 2e clic n'ajoute pas d'autres lignes vides)
      var d = doc.createElement("div");
      while (p.firstChild) d.appendChild(p.firstChild);
      p.parentNode.replaceChild(d, p);
      var gap = doc.createElement("div");
      gap.innerHTML = "<br>";
      if (d.nextSibling) d.parentNode.insertBefore(gap, d.nextSibling);
    });
    while (own.lastChild && isEmpty(own.lastChild)) own.removeChild(own.lastChild);
    own.setAttribute("style", BODY_STYLE);

    var out = own.outerHTML + '<div style="' + BODY_STYLE + '"><br></div>' + signatureHtml(inline);
    var rest = "";
    while (body.firstChild) { var n = body.firstChild; rest += n.nodeType === 1 ? n.outerHTML : (n.nodeType === 3 ? n.textContent : ""); body.removeChild(n); }
    if (rest) out += '<div><br></div>' + rest;
    return out;
  }

  function notify(item, msg, isError) {
    try {
      item.notificationMessages.replaceAsync("signer", {
        type: isError ? Office.MailboxEnums.ItemNotificationMessageType.ErrorMessage
                      : Office.MailboxEnums.ItemNotificationMessageType.InformationalMessage,
        message: msg, icon: "icon16", persistent: false
      });
    } catch (e) {}
  }

  function addInline(item, name, b64) {
    return new Promise(function (res) {
      item.getAttachmentsAsync(function (r) {
        var has = r.status === "succeeded" && r.value.some(function (a) { return a.name === name; });
        if (has) return res(true);
        item.addFileAttachmentFromBase64Async(b64, name, { isInline: true }, function (x) { res(x.status === "succeeded"); });
      });
    });
  }

  function signer(event) {
    var item = Office.context.mailbox.item;
    var done = function () { try { event.completed(); } catch (e) {} };
    var canInline = !!(item.addFileAttachmentFromBase64Async && item.getAttachmentsAsync && window.SIGNER_IMG);
    var prep = canInline
      ? Promise.all([addInline(item, LOGO, SIGNER_IMG.logo), addInline(item, BANNER, SIGNER_IMG.banner)])
          .then(function (r) { return r[0] && r[1]; })
      : Promise.resolve(false);
    prep.then(function (inline) {
      item.body.getAsync(Office.CoercionType.Html, function (r) {
        if (r.status !== "succeeded") { notify(item, "Signer : impossible de lire le mail.", true); return done(); }
        var html;
        try { html = rewrite(r.value, inline); }
        catch (e) { notify(item, "Signer : erreur (" + e.message + ").", true); return done(); }
        item.body.setAsync(html, { coercionType: Office.CoercionType.Html }, function (w) {
          if (w.status !== "succeeded") notify(item, "Signer : impossible d'écrire dans le mail.", true);
          else notify(item, "Signature et police Aptos appliquées.", false);
          done();
        });
      });
    });
  }

  window.signer = signer;
  Office.onReady(function () {
    if (Office.actions && Office.actions.associate) Office.actions.associate("signer", signer);
  });
})();
