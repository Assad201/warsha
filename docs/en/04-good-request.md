<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 4. How to write a good request

**Goal:** Write a request in five parts that gives you what you want on the first or second try.

A **request**, often called a prompt, is the text you send to the model. Tell a tailor “I want a shirt” and you will get a shirt, though probably not the one you had in mind. Give your size, choose the cloth and show a picture, and you get much closer.

A model is like that tailor. It cannot read your mind, and it will guess whatever you did not write.

1. **Role**<br>Who is speaking, and to whom? “You write short messages to the customers of a sweet shop.”
2. **Material**<br>The facts it works with: the date, the price, the address. Put them between two clear marks such as `<facts>` and `</facts>` so they do not mix with the instructions.
3. **Limits**<br>What must it not do? “Use only these facts. If something is missing, say so.”
4. **Shape**<br>How long? A list or a paragraph? “Three sentences at most, no heading.”
5. **Example**<br>Show one result that you like. One example explains the tone better than ten adjectives.

**Leaves everything to guessing**

> Write a nice advert for the sweet shop.

**Has all five parts**

> You write short messages to the customers of a sweet shop.<br>
> Facts: Eid biscuits are ready from Tuesday. 4 rials a kilo. Order one day ahead.<br>
> Use only these facts and do not promise a discount.<br>
> Three sentences at most, no heading.<br>
> Example of the tone: “Today’s bread is hot, and the door is open until nine.”

**Fixed rules and a changing request**

In an app you write the role, limits and shape once, and they go along with every question. In code they are called `system`. The user’s question changes each time and is called `prompt`. That way nobody who uses your app has to know about roles and limits. They just type what they want.

```js
import { createAI, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({
    ar: 'كعك العيد جاهز من يوم الثلاثاء. الكيلو بأربعة ريالات.',
    en: 'Eid biscuits are ready from Tuesday. 4 rials a kilo.',
  }),
});

const message = await ai.text({
  system: `You write short messages to the customers of a sweet shop.
Use only the facts below. If something is missing, say so.
Three sentences at most, no heading. Answer in Arabic.

<facts>
Eid biscuits are ready from Tuesday. 4 rials a kilo. Order one day ahead.
</facts>`,
  prompt: 'Write a message for regular customers.',
});

console.log(message);
```

The rules are in English and ask for an answer in Arabic. You can mix languages like this. If you want a particular language, always say so.

**If you do not like the result**

Do not write “make it better”. Name the problem and change one thing at a time, so that you know what helped:

- Too long? Say how many sentences.
- Too formal? Add an example in the tone you like.
- It made something up? Add the correct fact, and let the model say when a fact is missing.

> **Tip:** Say what you want more than what you do not want. “Write for a sixty-year-old who dislikes jargon” is clearer than “do not be complicated”.

**Try it yourself:** [Try the weak request, then the good one, in the lab](https://assad201.github.io/warsha/#/lab/weak-and-good)

## Check your understanding

**1. You asked for a recipe and the model used things you do not have. Which part did you forget?**

- Role: you did not call it a cook
- Shape: you did not set the number of steps
- Material and limits: what you have, and nothing beyond it

<details><summary>Answer</summary>

Material and limits: what you have, and nothing beyond it<br>
List what is in the fridge, then say: use only these ingredients.

</details>

**2. The reply is right but the tone is cold. What is the quickest fix?**

- Send the same request several times
- Add one example sentence in the right tone
- Write “be amazing and creative”

<details><summary>Answer</summary>

Add one example sentence in the right tone<br>
An example shows the model what you mean. Adjectives mean something different to everyone.

</details>

---

Previous: [Your first app in five minutes](03-first-app.md) · Next: [Your first lines of code](05-first-code.md) · [All lessons](README.md)
