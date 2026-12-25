<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 1. What is an AI app?

**Goal:** Know the five parts of any AI app, and which of them you will make yourself.

Picture a new employee in a café. They have read a great deal and speak well, but they do not know your café: not your prices, not your opening hours. Ask them something they do not know and they may invent a polite, convincing answer.

That employee is the **model**: a program trained on huge amounts of text until it could write words that suit what you ask. In Warsha we use the Gemini models from Google.

The **app** is everything you put around that employee: the instructions, the facts, the checking, and the page people see.

Every question makes the same trip through five stops:

**Question** → **Rules** → **Model** → **Check** → **Screen**

1. **Question**<br>A customer writes: “Are you open on Friday?” It could also be a photo or a voice recording.
2. **Rules**<br>Your app adds your instructions before the question: who the assistant is, which facts it may use, and what to say when it does not know. The customer does not see them.
3. **Model**<br>Both travel over the internet to Google, and the model writes a reply.
4. **Check**<br>The reply comes back and your app checks it. Is it complete? Are the numbers sensible? Does it mention something that does not exist?
5. **Screen**<br>The customer sees the reply, shown safely and clearly, with a note that AI wrote it and can be wrong.

Notice that the model is one stop out of five. The other four are your work, and they decide whether people rely on your app or try it once and leave.

**A model on its own**

> Question: How much is your coffee?<br>
> Answer: Our coffee is 3 rials.<br>
> Where did that number come from? Nobody knows.

**A model inside your app**

> Question: How much is your coffee?<br>
> Answer: Black coffee is 1 rial.<br>
> The number comes from the list you wrote.

> **Careful:** A model does not know when it is wrong. It writes a false answer with the same confidence as a true one. That is why there is a check, and why we always let it say “I do not know”.

> **Tip:** A good first idea is usually small. “An assistant that answers questions about my aunt’s shop” is a better start than “an assistant that knows everything”.

**Try it yourself:** [Browse the ready apps and look for the five stops](https://assad201.github.io/warsha/#/apps)

## Check your understanding

**1. The assistant gave a price that is not on your list. Which stop do you fix first?**

- Screen: make the text larger
- Rules: give it the list and tell it not to guess
- Question: ask the customer to reword it

<details><summary>Answer</summary>

Rules: give it the list and tell it not to guess<br>
The model only knows your prices if you give them to it. After fixing the rules, the check can confirm the price in code.

</details>

**2. Why do we need a check if the model is so capable?**

- Because checking makes the reply faster
- Because Google requires it for each request
- Because it can be wrong, confidently, without noticing

<details><summary>Answer</summary>

Because it can be wrong, confidently, without noticing<br>
The tone of a reply says nothing about whether it is true. Making sure is the job of the app.

</details>

---

Next: [Your free key and its conditions](02-your-key.md) · [All lessons](README.md)
