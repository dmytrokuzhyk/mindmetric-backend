// Question banks and answer keys. Server-side only.
// Do not import this file from anything under site/.
// Copied from the live Netlify page. Each tier serves the first N questions
// in their original order, with no shuffle, so a given set of answers always
// produces the same score.
module.exports = {
  "quick": {
    "id": "quick",
    "name": "Quick Screen",
    "size": 10,
    "seconds": 480,
    "priceCents": 0,
    "questions": [
      {
        "id": "quick-01",
        "type": "text",
        "prompt": "If all Bloops are Razzles and all Razzles are Lazzles, are all Bloops definitely Lazzles?",
        "options": [
          "Yes",
          "No",
          "Cannot determine",
          "Only some"
        ],
        "answer": 0,
        "grid": null,
        "domain": "logical"
      },
      {
        "id": "quick-02",
        "type": "text",
        "prompt": "What number comes next: 2, 4, 8, 16, __?",
        "options": [
          "24",
          "32",
          "30",
          "28"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "quick-03",
        "type": "text",
        "prompt": "A clock shows 3:15. What is the angle between the hour and minute hands?",
        "options": [
          "0°",
          "7.5°",
          "15°",
          "22.5°"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "quick-04",
        "type": "text",
        "prompt": "Which word is the odd one out?",
        "options": [
          "Dog",
          "Cat",
          "Eagle",
          "Shark"
        ],
        "answer": 2,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "quick-05",
        "type": "text",
        "prompt": "If you rearrange \"CIFAIPC\" you get the name of a(n):",
        "options": [
          "City",
          "Country",
          "Ocean",
          "Animal"
        ],
        "answer": 2,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "quick-06",
        "type": "text",
        "prompt": "What is 15% of 200?",
        "options": [
          "25",
          "30",
          "35",
          "40"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "quick-07",
        "type": "text",
        "prompt": "Mary is twice as old as Ann was when Mary was as old as Ann is now. If Mary is 24, how old is Ann?",
        "options": [
          "12",
          "16",
          "18",
          "20"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "quick-08",
        "type": "text",
        "prompt": "Which conclusion follows: \"All A are B. Some B are C.\"",
        "options": [
          "All A are C",
          "Some A are C",
          "No A are C",
          "Cannot be determined"
        ],
        "answer": 3,
        "grid": null,
        "domain": "logical"
      },
      {
        "id": "quick-09",
        "type": "text",
        "prompt": "A store sells apples for $1.20 each or 5 for $5.00. How much do you save buying 10 in bulk?",
        "options": [
          "$1",
          "$2",
          "$2.50",
          "$3"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "quick-10",
        "type": "text",
        "prompt": "Complete the analogy — Book : Library :: Painting : ___",
        "options": [
          "Artist",
          "Canvas",
          "Gallery",
          "Museum"
        ],
        "answer": 2,
        "grid": null,
        "domain": "verbal"
      }
    ]
  },
  "professional": {
    "id": "professional",
    "name": "Professional",
    "size": 20,
    "seconds": 1200,
    "priceCents": 300,
    "questions": [
      {
        "id": "professional-01",
        "type": "text",
        "prompt": "In a race, you overtake the 2nd place runner. What position are you in now?",
        "options": [
          "1st",
          "2nd",
          "3rd",
          "Cannot determine"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "professional-02",
        "type": "pattern",
        "prompt": "Find the missing number in the matrix:",
        "options": [
          "48",
          "56",
          "64",
          "72"
        ],
        "answer": 2,
        "grid": [
          [
            2,
            4,
            8
          ],
          [
            3,
            9,
            27
          ],
          [
            4,
            16,
            "?"
          ]
        ],
        "domain": "pattern"
      },
      {
        "id": "professional-03",
        "type": "text",
        "prompt": "SILENT is to LISTEN as ENLIST is to:",
        "options": [
          "TINSEL",
          "INLETS",
          "LINEST",
          "SLIENT"
        ],
        "answer": 0,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "professional-04",
        "type": "text",
        "prompt": "A bat and ball cost $1.10. The bat costs $1 more than the ball. How much does the ball cost?",
        "options": [
          "$0.10",
          "$0.05",
          "$0.15",
          "$0.20"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-05",
        "type": "pattern",
        "prompt": "What comes next: 1, 1, 2, 3, 5, 8, 13, __?",
        "options": [
          "18",
          "19",
          "21",
          "22"
        ],
        "answer": 2,
        "grid": null,
        "domain": "pattern"
      },
      {
        "id": "professional-06",
        "type": "text",
        "prompt": "Five people sit in a row. Alice is between Bob and Carol. David is to Carol's right. Eve is at one end. Who is at the other end?",
        "options": [
          "Alice",
          "Bob",
          "David",
          "Carol"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "professional-07",
        "type": "text",
        "prompt": "If 6 workers build a wall in 8 days, how many days would 12 workers take?",
        "options": [
          "2",
          "4",
          "6",
          "3"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-08",
        "type": "text",
        "prompt": "Which shape has the greatest number of lines of symmetry?",
        "options": [
          "Rectangle",
          "Equilateral triangle",
          "Regular hexagon",
          "Square"
        ],
        "answer": 2,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-09",
        "type": "pattern",
        "prompt": "Complete the number grid:",
        "options": [
          "13",
          "14",
          "15",
          "16"
        ],
        "answer": 2,
        "grid": [
          [
            3,
            6,
            9
          ],
          [
            4,
            8,
            12
          ],
          [
            5,
            10,
            "?"
          ]
        ],
        "domain": "pattern"
      },
      {
        "id": "professional-10",
        "type": "text",
        "prompt": "A snail climbs 3m each day and slides 1m back each night. How many days to climb a 10m wall?",
        "options": [
          "5",
          "6",
          "7",
          "8"
        ],
        "answer": 0,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-11",
        "type": "text",
        "prompt": "Which letter: A Z B Y C X D __?",
        "options": [
          "E",
          "W",
          "V",
          "Y"
        ],
        "answer": 1,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "professional-12",
        "type": "text",
        "prompt": "Two trains 200km apart approach each other at 80 and 120km/h. A fly at 150km/h travels between them. How far does the fly travel?",
        "options": [
          "100km",
          "125km",
          "150km",
          "175km"
        ],
        "answer": 2,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-13",
        "type": "text",
        "prompt": "If the day before yesterday was Thursday, what day will it be the day after tomorrow?",
        "options": [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday"
        ],
        "answer": 0,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "professional-14",
        "type": "text",
        "prompt": "A rectangle has perimeter 48. Its length is 3× its width. What is its area?",
        "options": [
          "88",
          "108",
          "124",
          "132"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-15",
        "type": "text",
        "prompt": "Odd one out: 16, 25, 36, 48, 49, 64?",
        "options": [
          "25",
          "48",
          "49",
          "64"
        ],
        "answer": 1,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "professional-16",
        "type": "text",
        "prompt": "If all doctors are lawyers, and no lawyers are teachers, can a doctor be a teacher?",
        "options": [
          "Yes",
          "No",
          "Only sometimes",
          "Cannot determine"
        ],
        "answer": 1,
        "grid": null,
        "domain": "logical"
      },
      {
        "id": "professional-17",
        "type": "pattern",
        "prompt": "Find the missing value:",
        "options": [
          "72",
          "81",
          "90",
          "100"
        ],
        "answer": 1,
        "grid": [
          [
            1,
            4,
            9
          ],
          [
            16,
            25,
            36
          ],
          [
            49,
            64,
            "?"
          ]
        ],
        "domain": "pattern"
      },
      {
        "id": "professional-18",
        "type": "text",
        "prompt": "Lily is taller than Rose but shorter than Violet. Daisy is taller than Lily. Who is shortest?",
        "options": [
          "Lily",
          "Daisy",
          "Rose",
          "Violet"
        ],
        "answer": 2,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "professional-19",
        "type": "text",
        "prompt": "A number divided by 6 gives remainder 5. What remainder when divided by 3?",
        "options": [
          "0",
          "1",
          "2",
          "3"
        ],
        "answer": 2,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "professional-20",
        "type": "text",
        "prompt": "In a class of 40, 25 play football, 20 play cricket, 10 play both. How many play neither?",
        "options": [
          "3",
          "5",
          "7",
          "10"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      }
    ]
  },
  "elite": {
    "id": "elite",
    "name": "Elite",
    "size": 25,
    "seconds": 1800,
    "priceCents": 500,
    "questions": [
      {
        "id": "elite-01",
        "type": "text",
        "prompt": "At a party, everyone shakes hands once. 66 handshakes total. How many people?",
        "options": [
          "11",
          "12",
          "13",
          "14"
        ],
        "answer": 1,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-02",
        "type": "pattern",
        "prompt": "Next in series: 2, 6, 12, 20, 30, 42, __?",
        "options": [
          "52",
          "54",
          "56",
          "58"
        ],
        "answer": 2,
        "grid": null,
        "domain": "pattern"
      },
      {
        "id": "elite-03",
        "type": "text",
        "prompt": "A square is inscribed in a circle of radius 5. What is the area of the square?",
        "options": [
          "25",
          "50",
          "75",
          "100"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-04",
        "type": "text",
        "prompt": "\"Some smokes are trains. All trains are buses.\" Which conclusion is definite?",
        "options": [
          "Some smokes are buses",
          "All buses are smokes",
          "Some buses are smokes",
          "Both A and C"
        ],
        "answer": 3,
        "grid": null,
        "domain": "logical"
      },
      {
        "id": "elite-05",
        "type": "text",
        "prompt": "If PALE=2134, EARTH=41590, what is PEARL?",
        "options": [
          "24153",
          "24513",
          "21435",
          "21453"
        ],
        "answer": 0,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "elite-06",
        "type": "pattern",
        "prompt": "Find the missing value:",
        "options": [
          "72",
          "81",
          "84",
          "90"
        ],
        "answer": 1,
        "grid": [
          [
            4,
            9,
            16
          ],
          [
            25,
            36,
            49
          ],
          [
            64,
            "?",
            100
          ]
        ],
        "domain": "pattern"
      },
      {
        "id": "elite-07",
        "type": "text",
        "prompt": "A train 125m long passes a telegraph pole in 5s. How long to pass a 175m bridge?",
        "options": [
          "10s",
          "12s",
          "14s",
          "15s"
        ],
        "answer": 1,
        "grid": null,
        "domain": "logical"
      },
      {
        "id": "elite-08",
        "type": "text",
        "prompt": "In a 100m race, A beats B by 20m and B beats C by 10m. By how much does A beat C?",
        "options": [
          "28m",
          "29m",
          "30m",
          "32m"
        ],
        "answer": 0,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-09",
        "type": "text",
        "prompt": "A ball bounces 2/3 its drop height. Dropped from 27m, how far does it travel total?",
        "options": [
          "108m",
          "135m",
          "162m",
          "189m"
        ],
        "answer": 1,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-10",
        "type": "text",
        "prompt": "MISSISSIPPI — how many distinct arrangements of its letters?",
        "options": [
          "34650",
          "46200",
          "65780",
          "83160"
        ],
        "answer": 0,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "elite-11",
        "type": "pattern",
        "prompt": "Which continues: 0, 1, 3, 6, 10, 15, 21, __?",
        "options": [
          "26",
          "27",
          "28",
          "29"
        ],
        "answer": 2,
        "grid": null,
        "domain": "pattern"
      },
      {
        "id": "elite-12",
        "type": "text",
        "prompt": "A merchant marks 20% above cost, then gives 10% discount. Profit %?",
        "options": [
          "8%",
          "9%",
          "10%",
          "12%"
        ],
        "answer": 0,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-13",
        "type": "text",
        "prompt": "Six people form a committee. How many subcommittees of exactly 3?",
        "options": [
          "15",
          "18",
          "20",
          "24"
        ],
        "answer": 2,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-14",
        "type": "text",
        "prompt": "Which word cannot be made from \"COMPREHENSION\"?",
        "options": [
          "MICRO",
          "PHONE",
          "PRIME",
          "SHRINE"
        ],
        "answer": 3,
        "grid": null,
        "domain": "verbal"
      },
      {
        "id": "elite-15",
        "type": "pattern",
        "prompt": "Complete: 3, 8, 15, 24, 35, 48, __?",
        "options": [
          "60",
          "63",
          "65",
          "67"
        ],
        "answer": 1,
        "grid": null,
        "domain": "pattern"
      },
      {
        "id": "elite-16",
        "type": "text",
        "prompt": "Product of 3 children ages = 36. Sum = door number. Need one more clue. What is door number?",
        "options": [
          "11",
          "12",
          "13",
          "14"
        ],
        "answer": 2,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-17",
        "type": "text",
        "prompt": "A 4×4 grid — how many rectangles (including squares) are contained in it?",
        "options": [
          "36",
          "64",
          "100",
          "120"
        ],
        "answer": 2,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-18",
        "type": "text",
        "prompt": "If n! ends in exactly 10 zeros, what are the possible values of n?",
        "options": [
          "45 only",
          "44 only",
          "40 and 41",
          "44 and 45"
        ],
        "answer": 3,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-19",
        "type": "pattern",
        "prompt": "Find the missing value:",
        "options": [
          "21",
          "23",
          "25",
          "27"
        ],
        "answer": 1,
        "grid": [
          [
            7,
            11,
            17
          ],
          [
            13,
            17,
            23
          ],
          [
            19,
            "?",
            29
          ]
        ],
        "domain": "pattern"
      },
      {
        "id": "elite-20",
        "type": "text",
        "prompt": "A clock loses 1 min per hour. Set at noon, actual time when it shows 6 PM?",
        "options": [
          "6:06 PM",
          "6:04 PM",
          "6:08 PM",
          "6:12 PM"
        ],
        "answer": 0,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-21",
        "type": "text",
        "prompt": "100 people: 60 speak French, 50 Spanish, 30 both. How many speak neither?",
        "options": [
          "10",
          "15",
          "20",
          "25"
        ],
        "answer": 2,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-22",
        "type": "text",
        "prompt": "3-digit number: digit sum=17, tens=hundreds+3, units=hundreds-1. What is the number?",
        "options": [
          "476",
          "584",
          "692",
          "395"
        ],
        "answer": 0,
        "grid": null,
        "domain": "numerical"
      },
      {
        "id": "elite-23",
        "type": "text",
        "prompt": "P(A)=0.6, P(B)=0.5, P(A∩B)=0.3. What is P(A∪B)?",
        "options": [
          "0.6",
          "0.7",
          "0.8",
          "0.9"
        ],
        "answer": 2,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-24",
        "type": "text",
        "prompt": "How many diagonals does a decagon (10-sided polygon) have?",
        "options": [
          "25",
          "30",
          "35",
          "40"
        ],
        "answer": 2,
        "grid": null,
        "domain": "spatial"
      },
      {
        "id": "elite-25",
        "type": "text",
        "prompt": "A cistern has 3 pipes. A fills in 10h, B in 15h, C drains in 20h. All open — time to fill?",
        "options": [
          "8h",
          "9h",
          "10h",
          "12h"
        ],
        "answer": 3,
        "grid": null,
        "domain": "spatial"
      }
    ]
  }
};
