# My games

A small website of games for a child's iPad. No build step.

- `index.html`: the portal, with one big icon per game
- `rex/`: Rex chomp, a giant T. rex that chomps flying food. Speed and similar settings are at the top of its script. `rex/?2` is the two player race: each player taps their own half, and the first full belly wins the round.
- `splash/`: tap the water to splash floating animals into the air. Settings are at the top of its script.
- `sing/`: Critter choir. Drag creatures into one of five places and each sings its own part of that place's looping song; tapping the friend in the sky switches to a sleepy version. The tunes are plain text at the top of its script, and all sound is made in code. The heart saves a band to the gallery. Bands are kept in the browser's storage on that device only.
- `paint/`: a simple paint app. Saved pictures go to its gallery, which is kept in the browser's database on that device only.
- `adventures/`: a 3D jungle to run around in and race through, for two players on a split screen or one player against the computer. `index.html` is the game (settings at the top of its script), `map.js` says where things are, `world.js` builds the jungle and paints its textures in code, `animals.js` gives the animals fur, scales and movement. The animals in `models/` are sculpted by `make/animals.py`. `three.js` is a minified copy of Three.js 0.188 (MIT license). If the device is slow, the game lowers its picture sharpness by itself.
- `fling/`: Dino fling, a slingshot game with 40 levels. The levels are plain text at the top of its script, with the letters explained above them. The player never runs out of dinosaurs. Stars are kept in the browser's storage on that device only. The physics come from Planck.js (MIT license), kept in the same folder.
- `pals/`: Wild pals. Creatures wander a map of six places; drag to explore, tap one to battle it with your buddy using three moves, and every creature you beat goes in the backpack. Tap a backpack creature twice to make it your buddy. The buddy gains a level per win and evolves at level 3 and again at level 6, and each time the player picks one of two forms (Big or Sparkle, then Mega or Royal). In the backpack, the small pictures under a creature switch it to any form it has reached; dots show the wins still needed. Health, hit strength and the creature, move and place lists are at the top of its script. Progress is kept in the browser's storage on that device only.
- `grow/`: Eat and grow. Start as an ant, eat fruit and smaller animals, and turn into the next of 15 animals each time the bar fills, up to a T. rex. Bigger animals have a red ring; one bite makes you one animal smaller, and there is no game over. `animals.js` holds the animals in size order, all drawn in code; speeds and amounts are at the top of the script in `index.html`. Its realistic pictures come from `real/make/grow.py`. Progress is kept in the browser's storage on that device only.
- `lunch/`: Runaway lunch, for one or two players on one screen. Food with legs runs away and the animals chase it; each player steers by sliding a finger on their own half. Glowing food does something special (pepper: fast, ice cream: freezes the food, broccoli: giant), and each round ends with a giant cake to share. Speeds, times and amounts are at the top of its script. The animals come from `grow/animals.js`; the cartoon food in `food.js` is a copy of Rex chomp's. It draws both looks itself, with the realistic cake and shoes from `real/make/lunch.py`.
- `bubbles/`: Baby bubbles, for a baby. Every touch pops the nearest bubble, sets free what is inside and plays the next note of a nursery song; the bubble then grows back in the same spot. There is no score and no end. The back arrow must be held for a moment, so that a baby's hand doesn't leave the game. Sizes, times and songs are at the top of its script. The animals in `friends.js` are copied from Splash. It draws both looks itself, and its realistic menu icon is a picture of the game made in a browser.

## The two looks

A switch at the top left of the portal changes every picture between the cartoon look and a realistic one. The choice is kept on that device as `look` in the browser's storage (`real`, or anything else for cartoon). Adventures looks realistic either way.

- `real/real.js` is loaded by every page. When the realistic look is on, it loads the pictures and helps draw them; its first comment lists what it offers. When it is off it does nothing.
- Each game folder has its own `real.js`, loaded after the game's script and only when the look is on. It replaces the game's drawing functions; rules, sounds and saves are the same in both looks. If a picture can't be loaded, the cartoon one is drawn instead.
- `real/art/` holds the pictures and `real/art.js` lists their sizes. They are 3D models rendered by the Python scripts in `real/make/` (Blender's `bpy` module, plus numpy, scipy, scikit-image and Pillow): `python run.py pals` renders what is missing in one set, `python icons.py` puts the menu icons together, and `python pack.py` copies the results into `real/art/`.
- After changing a `real.js`, raise the `?v=` number where the page loads it.

The portal shows a "New version!" button in place of its title when the portal or any game linked from it has changed since the device last updated.

To add a game, make a folder with its own `index.html`, link back to `../`, and add an icon link in the portal.

The site loads nothing from other websites. It has no service worker on purpose: Apple's Screen Time website limits have been reported to blank out Home Screen web apps that use one. The font is Lilita One (SIL Open Font License).
