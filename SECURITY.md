# الأمان

إذا وجدت ثغرة فلا تكتبها في مسألة عامة. أرسلها من
[صفحة البلاغات الخاصة](https://github.com/Assad201/warsha/security/advisories/new)، ويراها مشرفو المشروع فقط.

اكتب ما وجدته، وخطوات تكراره، وما الذي يستطيع المهاجم فعله. لا ترسل مفتاحاً حقيقياً.
هذا مشروع يعمل عليه متطوعون، فلا نعدك بموعد محدد للرد. نصلح آخر نسخة في الفرع `main` فقط.

يهمنا خصوصاً:

- أي طريق يخرج به مفتاح المستخدم من متصفحه إلى غير Google.
- نص من النموذج أو من شخص آخر يعمل كوداً في الصفحة.
- تطبيق معروض في نافذة المعاينة يصل إلى بيانات الموقع.
- طلب يتجاوز قواعد الخوادم في مجلد [`deploy/`](deploy/)، أو يكشف مفتاحها.
- كتابة ملفات خارج المجلد المختار في أداة `create-warsha-app`.

**تسرّب مفتاحك؟** احذفه فوراً من [AI Studio](https://aistudio.google.com/apikey) وأنشئ غيره. حذف الرسالة أو الملف لا يكفي.

---

# Security

If you find a vulnerability, do not describe it in a public issue. Send it through
[private vulnerability reporting](https://github.com/Assad201/warsha/security/advisories/new), which only the maintainers can see.

Say what you found, how to repeat it, and what an attacker could do with it. Do not send a real key.
Volunteers run this project, so we cannot promise a date for the answer. Only the latest version on `main` gets fixes.

We care most about:

- Any way for a user's key to leave their browser for anywhere but Google.
- Text from a model or a stranger that runs as code in the page.
- An app in the preview frame that reaches the site's data.
- A request that gets around the rules of the servers in [`deploy/`](deploy/), or reveals their key.
- `create-warsha-app` writing files outside the folder that was chosen.

**Did your key leak?** Delete it in [AI Studio](https://aistudio.google.com/apikey) at once and create another. Deleting the message
or the file is not enough.
