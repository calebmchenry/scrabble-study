# Hooks and bingos

These decks use North American home play, like the two- and three-letter drills. The answer checks below used Merriam-Webster’s Scrabble site on December 22, 2026. The [home dictionary](https://www.scrabbleplayers.org/w/Official_SCRABBLE_Players_Dictionary) and [North American tournament list](https://www.scrabbleplayers.org/w/NWL2023) differ. A tournament study sheet can suggest useful patterns, but it can also teach answers that the family dictionary rejects.

## Hooks

Choose a base word and try each letter before or after it. A word is a hook only if adding one letter at the selected end makes a playable word. For example, [QI](https://scrabble.merriam.com/finder/qi) takes S at the back and nothing at the front. It’s fine to submit an empty selection.

| Base | Bases | Bases with front hooks | Bases with back hooks | Bases with neither | Total plays |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Two letters](two-letter-words.txt) | 107 | 90 | 101 | 1 | 1,190 |
| [Three letters](three-letter-words.txt) | 1,076 | 474 | 947 | 59 | 3,872 |

The app checks two-letter bases against the existing three-letter list. [Four-letter hooks](four-letter-hooks.txt) contains just the 3,057 reachable four-letter words. The same answer can count as two plays. For example, BAT extends both BA and AT.

To check coverage, generate all 52 possible extensions per base and compare the accepted words for each base with [Merriam-Webster’s hook tables](https://scrabble.merriam.com/hook-words). All 1,183 sets matched, including bases absent from the tables because neither end takes a hook.

## Bingos

A six-letter stem plus one tile makes a rack to rearrange. Try RETINA with a P. PAINTER, PERTAIN and REPAINT all work. The [Asheville club’s study guide](https://www.ashevillescrabble.com/ewExternalFiles/6-7%20High%20Probability%20Stems%20%26%20Phrases-10.pdf) describes this practice technique.

The 25 stems come from the most productive groups on [Merriam-Webster’s bingo stems page](https://scrabble.merriam.com/bingo-stems), ranked by number of playable words. Each has 43–73 solutions across its possible seventh tiles. The probability of drawing each stem also depends on tile frequencies.

- **Starter** uses 50 handpicked racks with at least one familiar answer. Hints favor that answer.
- **All racks** mixes the 394 distinct racks in [bingos.txt](bingos.txt). The deck covers 973 seven-letter words, with no blanks or board letters.
- **By stem** holds six letters fixed and cycles through each playable seventh letter. Stems can overlap. For example, RETINA + S and SATIRE + N share the [same nine solutions](https://scrabble.merriam.com/finder/retains).

Each line of the file contains all accepted anagrams for one rack, separated by spaces. Group words by sorting their letters with duplicates intact. Check each stem by adding A through Z in turn, collecting every matching group, and comparing the resulting set with its reference entry. All 25 sets matched.

## Data and maintenance

The four-letter and bingo candidates came from the [Wordnik Wordlist, July 2021](https://github.com/wordnik/wordlist/blob/main/wordlist-20210729.txt) ([MIT license](public/wordnik-license.txt)). Filter candidates against the home references above before adding them. The initial comparison excluded 782 four-letter candidates and 11 seven-letter candidates, and identified 29 missing four-letter words and four missing bingos. The decks include those corrections. The older [ENABLE list](https://github.com/dolph/dictionary) missed 236 reachable four-letter words and 57 bingos in the same comparison.

The stem names and starter words live in [src/drill.js](src/drill.js). Run `node --test` after editing any list. Tests check local counts, reachability, repeated tiles and sample answers. No lookup service is needed during practice.
