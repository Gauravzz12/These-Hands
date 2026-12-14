// src/game/enemySpritesV2.js
// Authentic high-resolution sprites and animations for enemies in "These Hands"
// Hand-crafted pixel art with thorough cropping, baseline ground anchoring, and complete pose sets

export const V2_CONFIGS = [
  {
    "idx": 0,
    "id": "01-training-dummy",
    "name": "Training Dummy",
    "refH": 909,
    "cheekX": 0.22,
    "cheekY": 0.55,
    "colors": [
      "#e0b060",
      "#c07030",
      "#b07050",
      "#e02020",
      "#804030"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/01-training-dummy-idle.webp",
        "w": 546,
        "h": 907
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/01-training-dummy-attack.webp",
        "w": 884,
        "h": 909
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/01-training-dummy-dizzy.webp",
        "w": 728,
        "h": 907
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/01-training-dummy-thumb.webp"
  },
  {
    "idx": 1,
    "id": "02-rubber-duck",
    "name": "Rubber Duck",
    "refH": 764,
    "cheekX": 0.2,
    "cheekY": 0.48,
    "colors": [
      "#f0b000",
      "#00e000",
      "#d05000",
      "#e0aa2e",
      "#ffcf3f"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/02-rubber-duck-idle.webp",
        "w": 593,
        "h": 701
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/02-rubber-duck-attack-water.webp",
        "w": 868,
        "h": 805
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/02-rubber-duck-dizzy.webp",
        "w": 626,
        "h": 764
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/02-rubber-duck-thumb.webp"
  },
  {
    "idx": 2,
    "id": "03-rubber-chicken",
    "name": "Rubber Chicken",
    "refH": 902,
    "cheekX": 0.2,
    "cheekY": 0.6,
    "colors": [
      "#f0b000",
      "#f02010",
      "#f05000",
      "#d63c30",
      "#ecc967"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/03-rubber-chicken-idle.webp",
        "w": 507,
        "h": 902
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/03-rubber-chicken-attack-egg.webp",
        "w": 750,
        "h": 1036
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/03-rubber-chicken-dizzy.webp",
        "w": 493,
        "h": 902
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/03-rubber-chicken-thumb.webp"
  },
  {
    "idx": 3,
    "id": "04-cardboard-knight",
    "name": "Cardboard Knight",
    "refH": 888,
    "cheekX": 0.25,
    "cheekY": 0.52,
    "colors": [
      "#a07050",
      "#b08060",
      "#b09060",
      "#d63c30",
      "#704030"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/04-cardboard-knight-idle.webp",
        "w": 796,
        "h": 888
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/04-cardboard-knight-attack.webp",
        "w": 777,
        "h": 905
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/04-cardboard-knight-dizzy.webp",
        "w": 813,
        "h": 871
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/04-cardboard-knight-thumb.webp"
  },
  {
    "idx": 4,
    "id": "05-grumpy-teddy",
    "name": "Grumpy Teddy",
    "refH": 900,
    "cheekX": 0.24,
    "cheekY": 0.36,
    "colors": [
      "#d98e3b",
      "#a8641f",
      "#f2c879",
      "#f7e3b0",
      "#5f3d20"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/05-grumpy-teddy-idle.webp",
        "w": 523,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/05-grumpy-teddy-attack.webp",
        "w": 514,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/05-grumpy-teddy-dizzy.webp",
        "w": 813,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/05-grumpy-teddy-thumb.webp"
  },
  {
    "idx": 5,
    "id": "06-sassy-goblin-sprout",
    "name": "Sassy Goblin Sprout",
    "refH": 877,
    "cheekX": 0.22,
    "cheekY": 0.48,
    "colors": [
      "#90e030",
      "#30b030",
      "#a0e030",
      "#b07040",
      "#70c020"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/06-sassy-goblin-sprout-idle.webp",
        "w": 902,
        "h": 877
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/06-sassy-goblin-sprout-attack-slingshot.webp",
        "w": 1007,
        "h": 1007
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/06-sassy-goblin-sprout-dizzy.webp",
        "w": 1157,
        "h": 990
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/06-sassy-goblin-sprout-thumb.webp"
  },
  {
    "idx": 6,
    "id": "07-mime",
    "name": "Mime",
    "refH": 904,
    "cheekX": 0.2,
    "cheekY": 0.58,
    "colors": [
      "#f4efe6",
      "#303030",
      "#d63c30",
      "#26232b",
      "#b0c0c0"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/07-mime-idle.webp",
        "w": 458,
        "h": 883
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/07-mime-attack-rope.webp",
        "w": 819,
        "h": 1014
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/07-mime-dizzy.webp",
        "w": 570,
        "h": 883
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/07-mime-thumb.webp"
  },
  {
    "idx": 7,
    "id": "08-cocky-goose",
    "name": "Cocky Goose",
    "refH": 902,
    "cheekX": 0.2,
    "cheekY": 0.55,
    "colors": [
      "#f2f0ea",
      "#d0d0e0",
      "#ef7d1a",
      "#e06010",
      "#501000"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/08-cocky-goose-idle.webp",
        "w": 544,
        "h": 902
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/08-cocky-goose-attack-honk.webp",
        "w": 1632,
        "h": 977
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/08-cocky-goose-dizzy.webp",
        "w": 826,
        "h": 952
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/08-cocky-goose-thumb.webp"
  },
  {
    "idx": 8,
    "id": "09-trash-panda",
    "name": "Trash Panda",
    "refH": 908,
    "cheekX": 0.24,
    "cheekY": 0.5,
    "colors": [
      "#9aa0a3",
      "#4c5054",
      "#a0a0b0",
      "#7d8894",
      "#00e040"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/09-trash-panda-idle.webp",
        "w": 693,
        "h": 885
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/09-trash-panda-attack.webp",
        "w": 963,
        "h": 908
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/09-trash-panda-dizzy.webp",
        "w": 1049,
        "h": 885
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/09-trash-panda-thumb.webp"
  },
  {
    "idx": 9,
    "id": "10-mischievous-monkey",
    "name": "Mischievous Monkey",
    "refH": 908,
    "cheekX": 0.22,
    "cheekY": 0.5,
    "colors": [
      "#a05010",
      "#00c070",
      "#602010",
      "#eecfa5",
      "#ffd23e"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/10-mischievous-monkey-idle.webp",
        "w": 812,
        "h": 908,
        "gCx": 0.499,
        "gFull": 1
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/10-mischievous-monkey-attack2.webp",
        "w": 877,
        "h": 925,
        "gCx": 0.498,
        "gFull": 1
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/10-mischievous-monkey-dizzy.webp",
        "w": 895,
        "h": 908,
        "gCx": 0.499,
        "gFull": 1
      },
      "bananaSling": {
        "src": "/enemy-sprites-v2/poses/10-mischievous-monkey-attack.webp",
        "w": 861,
        "h": 908,
        "gCx": 0.498,
        "gFull": 1
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/10-mischievous-monkey-attack.webp",
        "w": 861,
        "h": 908,
        "gCx": 0.498,
        "gFull": 1
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/10-mischievous-monkey-thumb.webp"
  },
  {
    "idx": 10,
    "id": "11-bodybuilder",
    "name": "Bodybuilder",
    "refH": 573,
    "cheekX": 0.22,
    "cheekY": 0.58,
    "colors": [
      "#e0a370",
      "#dc2626",
      "#b87333",
      "#1e293b"
    ],
    "poses": {
      "attack1": {
        "src": "/enemy-sprites-v2/poses/11-bodybuilder-attack1.webp",
        "w": 304,
        "h": 596
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/11-bodybuilder-dizzy.webp",
        "w": 245,
        "h": 573
      },
      "idle": {
        "src": "/enemy-sprites-v2/poses/11-bodybuilder-idle.webp",
        "w": 332,
        "h": 573
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/11-bodybuilder-attack2.webp",
        "w": 463,
        "h": 582
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/11-bodybuilder-thumb.webp"
  },
  {
    "idx": 11,
    "id": "12-luchador",
    "name": "Luchador Wrestler",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#000000",
      "#efc383",
      "#8e5e40",
      "#1f161a",
      "#b71f21"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/12-luchador-idle.webp",
        "w": 536,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/12-luchador-attack.webp",
        "w": 736,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/12-luchador-dizzy.webp",
        "w": 825,
        "h": 966
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/12-luchador-thumb.webp"
  },
  {
    "idx": 12,
    "id": "13-kickboxer",
    "name": "Kickboxer",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#c0272d",
      "#e8b23a",
      "#eec39f",
      "#8e2321",
      "#2b2b33"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/13-kickboxer-idle.webp",
        "w": 518,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/13-kickboxer-attack.webp",
        "w": 643,
        "h": 940
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/13-kickboxer-dizzy.webp",
        "w": 598,
        "h": 959
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/13-kickboxer-thumb.webp"
  },
  {
    "idx": 13,
    "id": "14-adult-boxer",
    "name": "Adult Boxer",
    "refH": 619,
    "cheekX": 0.22,
    "cheekY": 0.58,
    "colors": [
      "#c92a2a",
      "#1e293b",
      "#e0a370",
      "#f59e0b"
    ],
    "poses": {
      "attack1": {
        "src": "/enemy-sprites-v2/poses/14-adult-boxer-attack1.webp",
        "w": 365,
        "h": 610
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/14-adult-boxer-dizzy.webp",
        "w": 251,
        "h": 619
      },
      "idle": {
        "src": "/enemy-sprites-v2/poses/14-adult-boxer-idle.webp",
        "w": 332,
        "h": 619
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/14-adult-boxer-attack2.webp",
        "w": 382,
        "h": 627
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/14-adult-boxer-thumb.webp"
  },
  {
    "idx": 14,
    "id": "15-sumo-champion",
    "name": "Sumo Champion",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#000000",
      "#f7cdad",
      "#9c6f5e",
      "#131115",
      "#000203"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/15-sumo-idle.webp",
        "w": 957,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/15-sumo-attack.webp",
        "w": 1250,
        "h": 905
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/15-sumo-dizzy.webp",
        "w": 1086,
        "h": 988
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/15-sumo-champion-thumb.webp"
  },
  {
    "idx": 15,
    "id": "16-castle-guard",
    "name": "Castle Guard",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#2f5d8a",
      "#7a4a21",
      "#8b93a0",
      "#3b2a1a",
      "#101820"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/16-castle-guard-idle.webp",
        "w": 370,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/16-castle-guard-attack.webp",
        "w": 564,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/16-castle-guard-dizzy.webp",
        "w": 656,
        "h": 943
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/16-castle-guard-thumb.webp"
  },
  {
    "idx": 16,
    "id": "17-royal-executioner",
    "name": "Royal Executioner",
    "refH": 900,
    "cheekX": 0.2,
    "cheekY": 0.56,
    "colors": [
      "#000000",
      "#503030",
      "#303030",
      "#101010",
      "#301010"
    ],
    "poses": {
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/17-royal-executioner-dizzy.webp",
        "w": 560,
        "h": 900
      },
      "idle": {
        "src": "/enemy-sprites-v2/poses/17-royal-executioner-idle.webp",
        "w": 568,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/17-royal-executioner-attack.webp",
        "w": 583,
        "h": 906
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/17-royal-executioner-thumb.webp"
  },
  {
    "idx": 17,
    "id": "18-knight",
    "name": "Knight",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.42,
    "colors": [
      "#000000",
      "#463b45",
      "#aba598",
      "#1e0a0c",
      "#000204"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/18-knight-idle.webp",
        "w": 564,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/18-knight-attack.webp",
        "w": 1077,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/18-knight-dizzy.webp",
        "w": 979,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/18-knight-thumb.webp"
  },
  {
    "idx": 18,
    "id": "19-barbarian",
    "name": "Barbarian",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.38,
    "colors": [
      "#5f3825",
      "#000000",
      "#b18364",
      "#271510",
      "#000203"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/19-barbarian-idle.webp",
        "w": 717,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/19-barbarian-attack.webp",
        "w": 645,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/19-barbarian-dizzy.webp",
        "w": 1197,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/19-barbarian-thumb.webp"
  },
  {
    "idx": 19,
    "id": "19-dark-knight",
    "name": "Dark Knight",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.33,
    "colors": [
      "#000000",
      "#202030",
      "#101020",
      "#303040",
      "#100020"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/19-dark-knight-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-idle.webp",
        "w": 499,
        "h": 900,
        "gCx": 0.492,
        "gFull": 1
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-attack.webp",
        "w": 716,
        "h": 940,
        "gCx": 0.537,
        "gFull": 1
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-dizzy.webp",
        "w": 690,
        "h": 900,
        "gCx": 0.514,
        "gFull": 1
      },
      "atkWindup": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-anim-atk-windup.webp",
        "w": 509,
        "h": 917,
        "gCx": 0.531,
        "gFull": 1
      },
      "atkFollow": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-anim-atk-follow.webp",
        "w": 509,
        "h": 917,
        "gCx": 0.501,
        "gFull": 1
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/19-dark-knight-anim-bulwark-windup.webp",
        "w": 498,
        "h": 900,
        "gCx": 0.485,
        "gFull": 1
      }
    }
  },
  {
    "idx": 20,
    "id": "21-skeleton-warrior",
    "name": "Skeleton Warrior",
    "refH": 900,
    "cheekX": 0.22,
    "cheekY": 0.52,
    "colors": [
      "#000000",
      "#b2aea0",
      "#8c8172",
      "#51423a",
      "#ae7652"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/21-skeleton-warrior-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/21-skeleton-warrior-idle.webp",
        "w": 577,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/21-skeleton-warrior-dizzy.webp",
        "w": 573,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/21-skeleton-warrior-attack.webp",
        "w": 584,
        "h": 935
      }
    }
  },
  {
    "idx": 21,
    "id": "22-zombie",
    "name": "Zombie",
    "refH": 900,
    "cheekX": 0.25,
    "cheekY": 0.54,
    "colors": [
      "#000000",
      "#744885",
      "#995c41",
      "#99cc70",
      "#5e8652"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/22-zombie-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/22-zombie-idle.webp",
        "w": 557,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/22-zombie-dizzy.webp",
        "w": 713,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/22-zombie-attack.webp",
        "w": 836,
        "h": 811
      }
    }
  },
  {
    "idx": 22,
    "id": "23-armored-skeleton",
    "name": "Armored Skeleton",
    "refH": 900,
    "cheekX": 0.22,
    "cheekY": 0.54,
    "colors": [
      "#000000",
      "#f0f0e0",
      "#100000",
      "#503020",
      "#f0f0f0"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/23-armored-skeleton-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/23-armored-skeleton-idle.webp",
        "w": 657,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/23-armored-skeleton-dizzy.webp",
        "w": 1378,
        "h": 963
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/23-armored-skeleton-attack.webp",
        "w": 878,
        "h": 843
      }
    }
  },
  {
    "idx": 23,
    "id": "24-tomb-ghoul",
    "name": "Scarab Swarm",
    "refH": 900,
    "cheekX": 0.25,
    "cheekY": 0.54,
    "colors": [
      "#000000",
      "#da9a01",
      "#7f440e",
      "#a05c07",
      "#2f6f55"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/24-tomb-ghoul-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/24-scarab-swarm-idle.webp",
        "w": 606,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/24-scarab-swarm-dizzy.webp",
        "w": 1332,
        "h": 937
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/24-scarab-swarm-attack.webp",
        "w": 1379,
        "h": 843
      }
    }
  },
  {
    "idx": 24,
    "id": "25-mummy-guard",
    "name": "Mummy Guard",
    "refH": 926,
    "cheekX": 0.22,
    "cheekY": 0.55,
    "colors": [
      "#000000",
      "#f0f0d0",
      "#908060",
      "#d0c090",
      "#f0e0c0"
    ],
    "thumb": "/enemy-sprites-v2/thumbs/25-mummy-guard-thumb.webp",
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/25-mummy-guard-idle.webp",
        "w": 470,
        "h": 926
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/25-mummy-guard-dizzy.webp",
        "w": 668,
        "h": 926
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/25-mummy-guard-attack.webp",
        "w": 747,
        "h": 910
      }
    }
  },
  {
    "idx": 30,
    "id": "31-werewolf",
    "name": "Werewolf",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.36,
    "colors": [
      "#000000",
      "#5f4e41",
      "#9c9578",
      "#241a18",
      "#050000"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/31-werewolf-idle.webp",
        "w": 760,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/31-werewolf-attack.webp",
        "w": 1056,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/31-werewolf-dizzy.webp",
        "w": 1071,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/31-werewolf-thumb.webp"
  },
  {
    "idx": 31,
    "id": "32-giant-spider",
    "name": "Giant Spider",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.4,
    "colors": [
      "#000000",
      "#1a121f",
      "#5f5249",
      "#0a060c",
      "#000204"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/32-giant-spider-idle.webp",
        "w": 1087,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/32-giant-spider-attack.webp",
        "w": 1103,
        "h": 1023
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/32-giant-spider-dizzy.webp",
        "w": 1065,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/32-giant-spider-thumb.webp"
  },
  {
    "idx": 32,
    "id": "33-orc-warrior",
    "name": "Orc Warrior",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.32,
    "colors": [
      "#000000",
      "#3d2f20",
      "#6a8849",
      "#110b0a",
      "#000402"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/33-orc-warrior-idle.webp",
        "w": 750,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/33-orc-warrior-attack.webp",
        "w": 815,
        "h": 964
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/33-orc-warrior-dizzy.webp",
        "w": 1300,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/33-orc-warrior-thumb.webp"
  },
  {
    "idx": 33,
    "id": "34-bog-witch",
    "name": "Bog Witch",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#000000",
      "#604080",
      "#704080",
      "#302040",
      "#b0d070"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/34-bog-witch-idle.webp",
        "w": 768,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/34-bog-witch-attack.webp",
        "w": 1001,
        "h": 934
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/34-bog-witch-dizzy.webp",
        "w": 956,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/34-bog-witch-thumb.webp"
  },
  {
    "idx": 34,
    "id": "35-shadow-beast",
    "name": "Shadow Beast",
    "refH": 900,
    "cheekX": 0.4,
    "cheekY": 0.42,
    "colors": [
      "#000000",
      "#321e4c",
      "#6a5a86",
      "#0e051d",
      "#000002"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/35-shadow-beast-idle.webp",
        "w": 981,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/35-shadow-beast-attack.webp",
        "w": 1402,
        "h": 1034
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/35-shadow-beast-dizzy.webp",
        "w": 1638,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/35-shadow-beast-thumb.webp"
  },
  {
    "idx": 35,
    "id": "36-giant-serpent",
    "name": "Giant Serpent",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#000000",
      "#01b051",
      "#2b3920",
      "#a9c55a",
      "#3d8338"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/36-giant-serpent-idle.webp",
        "w": 735,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/36-giant-serpent-attack.webp",
        "w": 893,
        "h": 1000
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/36-giant-serpent-dizzy.webp",
        "w": 1454,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/36-giant-serpent-thumb.webp"
  },
  {
    "idx": 36,
    "id": "37-anubis-warrior",
    "name": "Anubis Warrior",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.28,
    "colors": [
      "#000000",
      "#362e34",
      "#a99064",
      "#120a0c",
      "#000101"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/37-anubis-warrior-idle.webp",
        "w": 492,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/37-anubis-warrior-attack.webp",
        "w": 1001,
        "h": 1034
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/37-anubis-warrior-dizzy.webp",
        "w": 979,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/37-anubis-warrior-thumb.webp"
  },
  {
    "idx": 37,
    "id": "38-sphinx-riddler",
    "name": "Sphinx Riddler",
    "refH": 900,
    "cheekX": 0.42,
    "cheekY": 0.35,
    "colors": [
      "#000000",
      "#f0c060",
      "#b07030",
      "#100000",
      "#f0c050"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/38-sphinx-riddler-idle.webp",
        "w": 690,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/38-sphinx-riddler-attack.webp",
        "w": 838,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/38-sphinx-riddler-dizzy.webp",
        "w": 824,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/38-sphinx-riddler-thumb.webp"
  },
  {
    "idx": 38,
    "id": "39-giant-scorpion",
    "name": "Giant Scorpion",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.45,
    "colors": [
      "#000000",
      "#f05010",
      "#903010",
      "#d05010",
      "#703010"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/39-giant-scorpion-idle.webp",
        "w": 909,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/39-giant-scorpion-attack.webp",
        "w": 1037,
        "h": 1000
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/39-giant-scorpion-dizzy.webp",
        "w": 920,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/39-giant-scorpion-thumb.webp"
  },
  {
    "idx": 39,
    "id": "40-pharaoh-revenant",
    "name": "Pharaoh Revenant",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#000000",
      "#524256",
      "#c0a15b",
      "#20172e",
      "#000c1b"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-idle.webp",
        "w": 783,
        "h": 900,
        "gCx": 0.487,
        "gFull": 1
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-attack.webp",
        "w": 954,
        "h": 902,
        "gCx": 0.473,
        "gFull": 1
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-dizzy.webp",
        "w": 1208,
        "h": 900,
        "gCx": 0.486,
        "gFull": 1
      },
      "atkWindup": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-anim-atk-windup.webp",
        "w": 784,
        "h": 917,
        "gCx": 0.515,
        "gFull": 1
      },
      "atkFollow": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-anim-atk-follow.webp",
        "w": 832,
        "h": 917,
        "gCx": 0.534,
        "gFull": 1
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/40-pharaoh-revenant-anim-curse-release.webp",
        "w": 757,
        "h": 900,
        "gCx": 0.517,
        "gFull": 1
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/40-pharaoh-revenant-thumb.webp"
  },
  {
    "idx": 45,
    "id": "51-rusty-bot",
    "name": "Rusty Bot",
    "refH": 437,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#c97a3a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/51-rusty-bot-idle.webp",
        "w": 379,
        "h": 437
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/51-rusty-bot-dizzy.webp",
        "w": 372,
        "h": 439
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/51-rusty-bot-attack1.webp",
        "w": 412,
        "h": 436
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/51-rusty-bot-attack.webp",
        "w": 418,
        "h": 439
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/51-rusty-bot-thumb.webp"
  },
  {
    "idx": 46,
    "id": "52-welder-drone",
    "name": "Welder Drone",
    "refH": 437,
    "cheekX": 0.62,
    "cheekY": 0.42,
    "colors": [
      "#2e8b8b"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/52-welder-drone-idle.webp",
        "w": 435,
        "h": 437
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/52-welder-drone-dizzy.webp",
        "w": 351,
        "h": 437
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/52-welder-drone-attack1.webp",
        "w": 438,
        "h": 423
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/52-welder-drone-attack.webp",
        "w": 437,
        "h": 429
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/52-welder-drone-thumb.webp"
  },
  {
    "idx": 47,
    "id": "53-crusher-mech",
    "name": "Crusher Mech",
    "refH": 423,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#d9a521"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/53-crusher-mech-idle.webp",
        "w": 440,
        "h": 423
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/53-crusher-mech-dizzy.webp",
        "w": 361,
        "h": 439
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/53-crusher-mech-attack1.webp",
        "w": 397,
        "h": 439
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/53-crusher-mech-attack.webp",
        "w": 538,
        "h": 426
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/53-crusher-mech-thumb.webp"
  },
  {
    "idx": 48,
    "id": "54-sawblade-sentinel",
    "name": "Sawblade Sentinel",
    "refH": 438,
    "cheekX": 0.5,
    "cheekY": 0.22,
    "colors": [
      "#8a94a6"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/54-sawblade-sentinel-idle.webp",
        "w": 386,
        "h": 438
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/54-sawblade-sentinel-dizzy.webp",
        "w": 314,
        "h": 438
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/54-sawblade-sentinel-attack1.webp",
        "w": 438,
        "h": 374
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/54-sawblade-sentinel-attack.webp",
        "w": 438,
        "h": 309
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/54-sawblade-sentinel-thumb.webp"
  },
  {
    "idx": 49,
    "id": "55-factory-overlord",
    "name": "Factory Overlord",
    "refH": 439,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#5a4a42"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-idle.webp",
        "w": 398,
        "h": 439
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-dizzy.webp",
        "w": 404,
        "h": 438
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-attack1.webp",
        "w": 421,
        "h": 438
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-attack.webp",
        "w": 414,
        "h": 438
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-spPose.webp",
        "w": 399,
        "h": 496
      },
      "spFollow": {
        "src": "/enemy-sprites-v2/poses/55-factory-overlord-spFollow.webp",
        "w": 537,
        "h": 548
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/55-factory-overlord-thumb.webp"
  },
  {
    "idx": 50,
    "id": "46-bubble-crab",
    "name": "Bubble Crab",
    "refH": 375,
    "cheekX": 0.4,
    "cheekY": 0.3,
    "colors": [
      "#e86a3a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/46-bubble-crab-idle.webp",
        "w": 440,
        "h": 375
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/46-bubble-crab-dizzy.webp",
        "w": 438,
        "h": 435
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/46-bubble-crab-attack1.webp",
        "w": 439,
        "h": 349
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/46-bubble-crab-attack.webp",
        "w": 438,
        "h": 387
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/46-bubble-crab-thumb.webp"
  },
  {
    "idx": 51,
    "id": "47-sailor-squid",
    "name": "Sailor Squid",
    "refH": 439,
    "cheekX": 0.42,
    "cheekY": 0.28,
    "colors": [
      "#2e8b9a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/47-sailor-squid-idle.webp",
        "w": 389,
        "h": 439
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/47-sailor-squid-dizzy.webp",
        "w": 427,
        "h": 438
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/47-sailor-squid-attack1.webp",
        "w": 419,
        "h": 436
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/47-sailor-squid-attack.webp",
        "w": 422,
        "h": 438
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/47-sailor-squid-thumb.webp"
  },
  {
    "idx": 52,
    "id": "48-hammerhead-brawler",
    "name": "Hammerhead Brawler",
    "refH": 438,
    "cheekX": 0.5,
    "cheekY": 0.24,
    "colors": [
      "#7a8a9a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/48-hammerhead-brawler-idle.webp",
        "w": 407,
        "h": 438
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/48-hammerhead-brawler-dizzy.webp",
        "w": 364,
        "h": 436
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/48-hammerhead-brawler-attack1.webp",
        "w": 404,
        "h": 438
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/48-hammerhead-brawler-attack.webp",
        "w": 440,
        "h": 422
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/48-hammerhead-brawler-thumb.webp"
  },
  {
    "idx": 53,
    "id": "49-angler-horror",
    "name": "Angler Horror",
    "refH": 440,
    "cheekX": 0.62,
    "cheekY": 0.34,
    "colors": [
      "#2c3e5a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/49-angler-horror-idle.webp",
        "w": 432,
        "h": 440
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/49-angler-horror-dizzy.webp",
        "w": 427,
        "h": 438
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/49-angler-horror-attack1.webp",
        "w": 439,
        "h": 433
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/49-angler-horror-attack.webp",
        "w": 436,
        "h": 363
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/49-angler-horror-thumb.webp"
  },
  {
    "idx": 54,
    "id": "50-colossal-blue-whale",
    "name": "Colossal Blue Whale",
    "refH": 435,
    "cheekX": 0.8,
    "cheekY": 0.34,
    "colors": [
      "#2b5ea7"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-idle.webp",
        "w": 438,
        "h": 435
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-dizzy.webp",
        "w": 367,
        "h": 436
      },
      "attack1": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-attack1.webp",
        "w": 436,
        "h": 424
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-attack.webp",
        "w": 439,
        "h": 434
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-spPose.webp",
        "w": 497,
        "h": 491
      },
      "spFollow": {
        "src": "/enemy-sprites-v2/poses/50-colossal-blue-whale-spFollow.webp",
        "w": 550,
        "h": 552
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/50-colossal-blue-whale-thumb.webp"
  },
  {
    "idx": 55,
    "id": "46-elder-dragon",
    "name": "Elder Dragon",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.32,
    "colors": [
      "#000000",
      "#f8f5e7",
      "#c2bcc0",
      "#e9e9e9",
      "#d8bd72"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/46-elder-dragon-idle.webp",
        "w": 838,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/46-elder-dragon-attack.webp",
        "w": 796,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/46-elder-dragon-dizzy.webp",
        "w": 1237,
        "h": 956
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/46-elder-dragon-thumb.webp"
  },
  {
    "idx": 56,
    "id": "47-dragon-champion",
    "name": "Dragon Champion",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#000000",
      "#9eafc0",
      "#6b0125",
      "#4a5e79",
      "#b01c35"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/47-dragon-champion-idle.webp",
        "w": 864,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/47-dragon-champion-attack.webp",
        "w": 942,
        "h": 980
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/47-dragon-champion-dizzy.webp",
        "w": 1062,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/47-dragon-champion-thumb.webp"
  },
  {
    "idx": 57,
    "id": "48-crystal-dragon",
    "name": "Crystal Dragon",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.25,
    "colors": [
      "#0b3d4a",
      "#082a38",
      "#2fd6f5",
      "#8ff1ff",
      "#14606f"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/48-crystal-dragon-idle.webp",
        "w": 440,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/48-crystal-dragon-attack.webp",
        "w": 965,
        "h": 960
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/48-crystal-dragon-dizzy.webp",
        "w": 630,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/48-crystal-dragon-thumb.webp"
  },
  {
    "idx": 58,
    "id": "49-ancient-dragon",
    "name": "Ancient Dragon",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.32,
    "colors": [
      "#000000",
      "#9c9d94",
      "#828b57",
      "#434638",
      "#a1a093"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/49-ancient-dragon-idle.webp",
        "w": 746,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/49-ancient-dragon-attack.webp",
        "w": 907,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/49-ancient-dragon-dizzy.webp",
        "w": 1263,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/49-ancient-dragon-thumb.webp"
  },
  {
    "idx": 59,
    "id": "50-final-dragon-boss",
    "name": "Dragon Lord",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.36,
    "colors": [
      "#000000",
      "#745763",
      "#2e1c3e",
      "#130520",
      "#000101"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-boss-idle.webp",
        "w": 965,
        "h": 900,
        "gCx": 0.5,
        "gFull": 1
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-boss-attack.webp",
        "w": 1168,
        "h": 1021,
        "gCx": 0.597,
        "gFull": 1
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-boss-dizzy.webp",
        "w": 1620,
        "h": 900,
        "gCx": 0.489,
        "gFull": 1
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-anim-firebreath.webp",
        "w": 965,
        "h": 900,
        "gCx": 0.5,
        "gFull": 1
      },
      "atkWindup": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-anim-atk-windup.webp",
        "w": 962,
        "h": 917,
        "gCx": 0.571,
        "gFull": 1
      },
      "atkFollow": {
        "src": "/enemy-sprites-v2/poses/50-final-dragon-anim-atk-follow.webp",
        "w": 1095,
        "h": 1021,
        "gCx": 0.418,
        "gFull": 1
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/50-final-dragon-boss-thumb.webp"
  },
  {
    "idx": 40,
    "id": "41-troll",
    "name": "Troll",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.3,
    "colors": [
      "#000000",
      "#5f6c52",
      "#2b2a21",
      "#aab89b",
      "#92a181"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/41-troll-idle.webp",
        "w": 867,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/41-troll-attack.webp",
        "w": 792,
        "h": 1034
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/41-troll-dizzy.webp",
        "w": 1014,
        "h": 1049
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/41-troll-thumb.webp"
  },
  {
    "idx": 41,
    "id": "42-ogre",
    "name": "Ogre",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.28,
    "colors": [
      "#000000",
      "#85a754",
      "#534d2f",
      "#221613",
      "#000315"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/42-ogre-idle.webp",
        "w": 884,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/42-ogre-attack.webp",
        "w": 881,
        "h": 930
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/42-ogre-dizzy.webp",
        "w": 1497,
        "h": 916
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/42-ogre-thumb.webp"
  },
  {
    "idx": 42,
    "id": "43-minotaur",
    "name": "Minotaur",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.42,
    "colors": [
      "#000000",
      "#7c3c29",
      "#b38062",
      "#351412",
      "#000101"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/43-minotaur-idle.webp",
        "w": 680,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/43-minotaur-attack.webp",
        "w": 1050,
        "h": 917
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/43-minotaur-dizzy.webp",
        "w": 889,
        "h": 905
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/43-minotaur-thumb.webp"
  },
  {
    "idx": 43,
    "id": "44-cyclops",
    "name": "Cyclops",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.4,
    "colors": [
      "#000000",
      "#d0b050",
      "#703010",
      "#301010",
      "#101010"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/44-cyclops-idle.webp",
        "w": 806,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/44-cyclops-attack.webp",
        "w": 914,
        "h": 1000
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/44-cyclops-dizzy.webp",
        "w": 1230,
        "h": 1021
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/44-cyclops-thumb.webp"
  },
  {
    "idx": 44,
    "id": "20-stone-golem",
    "name": "Stone Golem",
    "refH": 900,
    "cheekX": 0.2,
    "cheekY": 0.66,
    "colors": [
      "#000000",
      "#64748b",
      "#38bdf8",
      "#65a30d",
      "#0f172a"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/20-stone-golem-idle.webp",
        "w": 1008,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/20-stone-golem-attack.webp",
        "w": 1094,
        "h": 947
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/20-stone-golem-dizzy.webp",
        "w": 1052,
        "h": 896
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/20-stone-golem-thumb.webp"
  },
  {
    "idx": 25,
    "id": "26-ninja-recruit",
    "name": "Ninja Recruit",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#2a3d66",
      "#d2382c",
      "#f2c894",
      "#1c2742",
      "#e8b088"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/26-ninja-recruit-idle.webp",
        "w": 663,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/26-ninja-recruit-attack.webp",
        "w": 893,
        "h": 950
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/26-ninja-recruit-dizzy.webp",
        "w": 747,
        "h": 973
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/26-ninja-recruit-thumb.webp"
  },
  {
    "idx": 26,
    "id": "27-shuriken-master",
    "name": "Shuriken Master",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#4a4f57",
      "#1f8a70",
      "#8a5a2b",
      "#f2c894",
      "#c9ced4"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/27-shuriken-master-idle.webp",
        "w": 681,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/27-shuriken-master-attack.webp",
        "w": 690,
        "h": 950
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/27-shuriken-master-dizzy.webp",
        "w": 943,
        "h": 1000
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/27-shuriken-master-thumb.webp"
  },
  {
    "idx": 27,
    "id": "28-samurai-duelist",
    "name": "Samurai Duelist",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#57a8d8",
      "#eef2f4",
      "#20242c",
      "#d2382c",
      "#e0a92e"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/28-samurai-duelist-idle.webp",
        "w": 412,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/28-samurai-duelist-attack.webp",
        "w": 984,
        "h": 950
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/28-samurai-duelist-dizzy.webp",
        "w": 1089,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/28-samurai-duelist-thumb.webp"
  },
  {
    "idx": 28,
    "id": "29-shadow-assassin",
    "name": "Shadow Assassin",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#6a3fa0",
      "#2c2438",
      "#9a5ae0",
      "#e8b088",
      "#17141f"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/29-shadow-assassin-idle.webp",
        "w": 712,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/29-shadow-assassin-attack.webp",
        "w": 924,
        "h": 954
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/29-shadow-assassin-dizzy.webp",
        "w": 849,
        "h": 1002
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/29-shadow-assassin-thumb.webp"
  },
  {
    "idx": 29,
    "id": "30-shogun-warlord",
    "name": "Shogun Warlord",
    "refH": 900,
    "cheekX": 0.18,
    "cheekY": 0.55,
    "colors": [
      "#d9a72e",
      "#23202a",
      "#b03030",
      "#eec39a",
      "#9aa4ae"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-idle.webp",
        "w": 489,
        "h": 900,
        "gCx": 0.489,
        "gFull": 1
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-attack.webp",
        "w": 494,
        "h": 921,
        "gCx": 0.502,
        "gFull": 1,
        "gs": 1.5,
        "gy": 0.08
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-dizzy.webp",
        "w": 859,
        "h": 923,
        "gCx": 0.545,
        "gFull": 1
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-anim-special.webp",
        "w": 766,
        "h": 900,
        "gCx": 0.5,
        "gFull": 1,
        "gs": 1.5,
        "gy": 0.09
      },
      "atkWindup": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-anim-atk-windup.webp",
        "w": 488,
        "h": 917,
        "gCx": 0.526,
        "gFull": 1,
        "gs": 1.35,
        "gy": 0.05
      },
      "atkFollow": {
        "src": "/enemy-sprites-v2/poses/30-shogun-warlord-anim-atk-follow.webp",
        "w": 470,
        "h": 917,
        "gCx": 0.488,
        "gFull": 1,
        "gs": 1.5,
        "gy": 0.08
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/30-shogun-warlord-thumb.webp"
  },
  {
    "idx": 200,
    "id": "w1-01-asura-footman",
    "name": "Asura Footman",
    "refH": 900,
    "cheekX": 0.22,
    "cheekY": 0.5,
    "colors": [
      "#c33d21",
      "#e8a33d",
      "#7a1f10",
      "#f2c063"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-01-asura-footman-idle.webp",
        "w": 659,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-01-asura-footman-attack.webp",
        "w": 832,
        "h": 915
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-01-asura-footman-dizzy.webp",
        "w": 683,
        "h": 913
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-01-asura-footman-thumb.webp"
  },
  {
    "idx": 201,
    "id": "w1-02-rakshasa-huntress",
    "name": "Rakshasa Huntress",
    "refH": 900,
    "cheekX": 0.24,
    "cheekY": 0.48,
    "colors": [
      "#5a6b80",
      "#c22e3a",
      "#e8b23d",
      "#1c2430"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-02-rakshasa-huntress-idle.webp",
        "w": 476,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-02-rakshasa-huntress-attack.webp",
        "w": 458,
        "h": 915
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-02-rakshasa-huntress-dizzy.webp",
        "w": 461,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-02-rakshasa-huntress-thumb.webp"
  },
  {
    "idx": 202,
    "id": "w1-03-kumbhakaran",
    "name": "Kumbhakaran",
    "refH": 900,
    "cheekX": 0.42,
    "cheekY": 0.15,
    "colors": [
      "#8a5a3b",
      "#c9962e",
      "#2a1a12",
      "#c22e2e"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-03-kumbhakaran-idle.webp",
        "w": 501,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-03-kumbhakaran-attack.webp",
        "w": 491,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-03-kumbhakaran-dizzy.webp",
        "w": 507,
        "h": 900
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/w1-03-kumbhakaran-sppose.webp",
        "w": 480,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-03-kumbhakaran-thumb.webp"
  },
  {
    "idx": 203,
    "id": "w1-04-mahishasura",
    "name": "Mahishasura",
    "refH": 900,
    "cheekX": 0.3,
    "cheekY": 0.38,
    "colors": [
      "#23202c",
      "#d9a441",
      "#b03a2e",
      "#3f6fb5"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-04-mahishasura-idle.webp",
        "w": 434,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-04-mahishasura-attack.webp",
        "w": 590,
        "h": 915
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-04-mahishasura-dizzy.webp",
        "w": 432,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-04-mahishasura-thumb.webp"
  },
  {
    "idx": 204,
    "id": "w1-05-vetala-warlock",
    "name": "Vetala Warlock",
    "refH": 900,
    "cheekX": 0.26,
    "cheekY": 0.4,
    "colors": [
      "#8a8d90",
      "#3a2b52",
      "#4de06a",
      "#d9c9a8"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-05-vetala-warlock-idle.webp",
        "w": 551,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-05-vetala-warlock-attack.webp",
        "w": 546,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-05-vetala-warlock-dizzy.webp",
        "w": 499,
        "h": 940
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-05-vetala-warlock-thumb.webp"
  },
  {
    "idx": 205,
    "id": "w1-06-ravana",
    "name": "Ravana",
    "refH": 900,
    "cheekX": 0.5,
    "cheekY": 0.21,
    "colors": [
      "#b03024",
      "#e8a33d",
      "#1e1a1e",
      "#f2d060"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w1-06-ravana-idle.webp",
        "w": 468,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w1-06-ravana-attack.webp",
        "w": 484,
        "h": 900
      },
      "spFollow": {
        "src": "/enemy-sprites-v2/poses/w1-06-ravana-spfollow.webp",
        "w": 543,
        "h": 900,
        "gCx": 0.5,
        "gFull": 1
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w1-06-ravana-dizzy.webp",
        "w": 466,
        "h": 900
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/w1-06-ravana-sppose.webp",
        "w": 543,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w1-06-ravana-thumb.webp"
  },
  {
    "idx": 210,
    "id": "w2-01-shade-dummy",
    "name": "Shade of the Dummy",
    "refH": 900,
    "cheekX": 0.24,
    "cheekY": 0.45,
    "colors": [
      "#2a2430",
      "#8a5ae0",
      "#4a3a5e",
      "#c9a8ff"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-01-shade-dummy-idle.webp",
        "w": 492,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-01-shade-dummy-attack.webp",
        "w": 511,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-01-shade-dummy-dizzy.webp",
        "w": 486,
        "h": 940
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-01-shade-dummy-thumb.webp"
  },
  {
    "idx": 211,
    "id": "w2-02-umbral-mime",
    "name": "Umbral Mime",
    "refH": 900,
    "cheekX": 0.26,
    "cheekY": 0.3,
    "colors": [
      "#17141c",
      "#cfd2d8",
      "#8a5ae0",
      "#3a3444"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-02-umbral-mime-idle.webp",
        "w": 338,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-02-umbral-mime-attack.webp",
        "w": 349,
        "h": 915
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-02-umbral-mime-dizzy.webp",
        "w": 342,
        "h": 936
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-02-umbral-mime-thumb.webp"
  },
  {
    "idx": 212,
    "id": "w2-03-umbral-puppeteer",
    "name": "Umbral Puppeteer",
    "refH": 900,
    "cheekX": 0.48,
    "cheekY": 0.23,
    "colors": [
      "#1d1a24",
      "#8a5ae0",
      "#e8e2d4",
      "#9a6b42"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-03-umbral-puppeteer-idle.webp",
        "w": 454,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-03-umbral-puppeteer-attack.webp",
        "w": 483,
        "h": 886
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-03-umbral-puppeteer-dizzy.webp",
        "w": 433,
        "h": 942
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/w2-03-umbral-puppeteer-sppose.webp",
        "w": 491,
        "h": 953
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-03-umbral-puppeteer-thumb.webp"
  },
  {
    "idx": 213,
    "id": "w2-04-gloom-serpent",
    "name": "Gloom Serpent",
    "refH": 900,
    "cheekX": 0.26,
    "cheekY": 0.3,
    "colors": [
      "#241f2e",
      "#9a6ae0",
      "#4a3a5e",
      "#d8c8ff"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-04-gloom-serpent-idle.webp",
        "w": 464,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-04-gloom-serpent-attack.webp",
        "w": 463,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-04-gloom-serpent-dizzy.webp",
        "w": 446,
        "h": 916
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-04-gloom-serpent-thumb.webp"
  },
  {
    "idx": 214,
    "id": "w2-05-hollow-monk",
    "name": "The Hollow Monk",
    "refH": 900,
    "cheekX": 0.26,
    "cheekY": 0.32,
    "colors": [
      "#201c2a",
      "#a87ae8",
      "#574a6e",
      "#e2d6ff"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-05-hollow-monk-idle.webp",
        "w": 524,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-05-hollow-monk-attack.webp",
        "w": 524,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-05-hollow-monk-dizzy.webp",
        "w": 532,
        "h": 939
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-05-hollow-monk-thumb.webp"
  },
  {
    "idx": 215,
    "id": "w2-06-dark-slapper",
    "name": "The Dark Slapper",
    "refH": 900,
    "cheekX": 0.24,
    "cheekY": 0.42,
    "colors": [
      "#14101c",
      "#9a5ae0",
      "#3a2c52",
      "#c9a8ff"
    ],
    "poses": {
      "idle": {
        "src": "/enemy-sprites-v2/poses/w2-06-dark-slapper-idle.webp",
        "w": 512,
        "h": 900
      },
      "attack": {
        "src": "/enemy-sprites-v2/poses/w2-06-dark-slapper-attack.webp",
        "w": 518,
        "h": 900
      },
      "dizzy": {
        "src": "/enemy-sprites-v2/poses/w2-06-dark-slapper-dizzy.webp",
        "w": 507,
        "h": 909
      },
      "spPose": {
        "src": "/enemy-sprites-v2/poses/w2-06-dark-slapper-dizzy.webp",
        "w": 500,
        "h": 900
      }
    },
    "thumb": "/enemy-sprites-v2/thumbs/w2-06-dark-slapper-thumb.webp"
  }
];

const SPRITE_CACHE = {};
let _prevKeep = new Set();

const __probeCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (__probeCanvas) { __probeCanvas.width = 16; __probeCanvas.height = 16; }
const __probeCtx = __probeCanvas ? __probeCanvas.getContext('2d', { willReadFrequently: true }) : null;

const __bboxCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (__bboxCanvas) { __bboxCanvas.width = 64; __bboxCanvas.height = 64; }
const __bboxCtx = __bboxCanvas ? __bboxCanvas.getContext('2d', { willReadFrequently: true }) : null;

function buildSilhouetteCanvas(sourceCanvas) {
  // Half resolution: the silhouette is a split-second white hit-flash drawn
  // scaled to the pose box, so half res is visually identical and halves
  // the per-pose memory (every pose keeps one of these next to its sprite).
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(sourceCanvas.width / 2));
  c.height = Math.max(1, Math.round(sourceCanvas.height / 2));
  const ctx = c.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

function loadPoseImage(poseDef) {
  if (poseDef.ready || poseDef.loading) return;
  poseDef.loading = true;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const origW = img.naturalWidth || poseDef.w;
    const origH = img.naturalHeight || poseDef.h;

    // Scale down oversized source textures (e.g. 1530x1420 down to max 500px).
    // The screen display size of enemies is ~250-350px. Capping at 500px keeps visuals
    // pin-sharp on retina while cutting memory & fill rate by up to 10x!
    const MAX_DIM = 500;
    let cw = origW, ch = origH;
    if (cw > MAX_DIM || ch > MAX_DIM) {
      const s = MAX_DIM / Math.max(cw, ch);
      cw = Math.round(cw * s);
      ch = Math.round(ch * s);
    }

    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, cw, ch);

    poseDef.img = c;
    poseDef._imgWhite = null;
    if (!poseDef.w) poseDef.w = origW;
    if (!poseDef.h) poseDef.h = origH;
    // Measure the opaque content box on a shared 64x64 willReadFrequently probe
    // canvas so the renderer can plant the character's feet on the stage ground line
    // without stalling/copying the main 500px canvas back from GPU memory.
    try {
      if (__bboxCtx) {
        const bw = 64, bh = 64;
        __bboxCtx.clearRect(0, 0, bw, bh);
        __bboxCtx.drawImage(c, 0, 0, bw, bh);
        const data = __bboxCtx.getImageData(0, 0, bw, bh).data;
        const nRows = bh;
        const rows = new Array(nRows).fill(0);
        for (let y = 0; y < nRows; y++) {
          let cnt = 0;
          for (let x = 0; x < bw; x++) {
            if (data[(y * bw + x) * 4 + 3] > 24) cnt++;
          }
          rows[y] = cnt;
        }
        let total = 0;
        for (let ry = 0; ry < nRows; ry++) total += rows[ry];
        if (total <= 0) {
          console.warn(`[V2] Pose image is completely blank: ${poseDef.src}`);
          poseDef.isBlank = true;
          poseDef.ready = false;
          poseDef.loading = false;
          return;
        }
        poseDef.isBlank = false;
        const act = rows.map((v, ry) => v > 0 || (ry > 0 && rows[ry - 1] > 0 && ry < nRows - 1 && rows[ry + 1] > 0));
        const clusters = [];
        let cur = null;
        for (let ry = 0; ry < nRows; ry++) {
          if (act[ry]) { if (!cur) cur = { top: ry, bot: ry, mass: 0 }; cur.bot = ry; cur.mass += rows[ry]; }
          else if (cur) { clusters.push(cur); cur = null; }
        }
        if (cur) clusters.push(cur);
        clusters.sort((a, b) => b.mass - a.mass);
        const main = clusters[0];
        let left = bw, right = -1;
        for (let y = main.top; y <= main.bot; y++) {
          for (let x = 0; x < bw; x++) {
            if (data[(y * bw + x) * 4 + 3] > 24) { if (x < left) left = x; if (x > right) right = x; }
          }
        }
        poseDef.gTop = main.top / bh;
        poseDef.gBot = Math.min(1, (main.bot + 1) / bh);
        poseDef.gCx = left <= right ? ((left + right) / 2) / bw : 0.5;
      }
    } catch { /* measurement is best-effort; defaults keep old behaviour */ }
    poseDef.ready = true;
    poseDef.loading = false;
  };
  img.onerror = () => {
    poseDef.loading = false;
    poseDef.ready = false;
    poseDef.isError = true;
  };
  img.src = poseDef.src;
}

V2_CONFIGS.push({
    "idx": 300,
    "id": "51-golden-dummy",
    "name": "Golden Dummy",
    "refH": 909,
    "cheekX": 0.22,
    "cheekY": 0.55,
    "colors": ["#ffd94d", "#d99a16", "#b07050", "#e02020", "#8a5a00"],
    "poses": {
      "idle": { "src": "/enemy-sprites-v2/poses/51-golden-dummy-idle.webp", "w": 548, "h": 907 },
      "attack": { "src": "/enemy-sprites-v2/poses/51-golden-dummy-attack.webp", "w": 597, "h": 1001 },
      "dizzy": { "src": "/enemy-sprites-v2/poses/51-golden-dummy-dizzy.webp", "w": 588, "h": 962 }
    },
    "thumb": "/enemy-sprites-v2/thumbs/51-golden-dummy-thumb.webp"
  });

const V2_BY_IDX = new Map(V2_CONFIGS.map((c) => [c.idx, c]));

export function isV2Enemy(index) {
  return typeof index === 'number' && ((index >= 0 && index <= 59) || (index >= 200 && index <= 205) || (index >= 210 && index <= 215) || index === 300);
}

export function preloadV2Sprites(targetIndex = 0, extraKeep = null) {
  const current = typeof targetIndex === 'number' ? targetIndex : 0;
  let nextIdx = current;
  if (current >= 0 && current < 59) nextIdx = current + 1;
  else if ((current >= 200 && current < 205) || (current >= 210 && current < 215)) nextIdx = current + 1;
  const toLoad = new Set([0, current, nextIdx]);
  if (Array.isArray(extraKeep)) {
    for (const k of extraKeep) if (typeof k === 'number') toLoad.add(k);
  }
  for (const idx of toLoad) {
    if (isV2Enemy(idx)) {
      getV2Sprite(idx);
    }
  }
  // Evict decoded sprite canvases outside the keep window. The window is
  // the union of this call's and the previous call's neighbourhoods,
  // because spawn fires preload(current) + preload(current + 1) back to
  // back and one call's window must not evict the other's. Without this
  // the cache grows ~8-16 MB per enemy visited and never shrinks - the
  // main low-end RAM/lag driver. Evicted enemies simply re-decode on
  // demand via getV2Sprite; poses mid-load write into orphaned objects
  // and are garbage-collected harmlessly.
  const prevIdx = (current > 0 && current <= 59) || (current > 200 && current <= 205) || (current > 210 && current <= 215) ? current - 1 : current;
  const mine = new Set([0, prevIdx, current, nextIdx]);
  if (Array.isArray(extraKeep)) {
    for (const k of extraKeep) if (typeof k === 'number') mine.add(k);
  }
  for (const key of Object.keys(SPRITE_CACHE)) {
    const idx = +key;
    if (!mine.has(idx) && !_prevKeep.has(idx)) delete SPRITE_CACHE[key];
  }
  _prevKeep = mine;
}


// Self-heal for backgrounded tabs/apps: mobile browsers (Brave/Chrome on
// Android especially) can discard offscreen-canvas backing stores while the
// page is hidden. The canvas element survives but reads back fully
// transparent, so the enemy would stay invisible forever because poses are
// rasterized into canvases exactly once. Probe cached pose canvases with a
// tiny downscale; any pose that reads back blank gets reloaded from its PNG.
function canvasBlank(c) {
  if (!c || !c.width || !c.height || !__probeCtx) return true;
  try {
    __probeCtx.clearRect(0, 0, 16, 16);
    __probeCtx.drawImage(c, 0, 0, 16, 16);
    const d = __probeCtx.getImageData(0, 0, 16, 16).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return false;
    return true;
  } catch { return false; }
}
export function healV2Sprites() {
  let healed = 0;
  for (const idx of Object.keys(SPRITE_CACHE)) {
    const spr = SPRITE_CACHE[idx];
    if (!spr || !spr.poses) continue;
    for (const pName of Object.keys(spr.poses)) {
      const pose = spr.poses[pName];
      if (pose.ready && canvasBlank(pose.img)) {
        pose.ready = false; pose.loading = false; pose._imgWhite = null;
        loadPoseImage(pose);
        healed++;
      } else if (pose.ready && pose._imgWhite && canvasBlank(pose._imgWhite)) {
        pose._imgWhite = buildSilhouetteCanvas(pose.img);
        healed++;
      }
    }
  }
  return healed;
}

export function getV2Sprite(index) {
  if (!isV2Enemy(index)) return null;
  if (SPRITE_CACHE[index]) return SPRITE_CACHE[index];

  const cfg = V2_BY_IDX.get(index);
  if (!cfg) return null;
  const poses = {};
  const bySrc = new Map();

  // Initialize poses (deduplicated per unique image URL)
  for (const [pName, pDef] of Object.entries(cfg.poses)) {
    let poseObj = bySrc.get(pDef.src);
    if (!poseObj) {
      poseObj = {
        name: pName,
        src: pDef.src,
        w: pDef.w,
        h: pDef.h,
        ready: false,
        loading: false,
        gTop: (typeof pDef.gTop === "number") ? pDef.gTop : 0,
        gBot: (typeof pDef.gBot === "number") ? pDef.gBot : 1,
        gCx: (typeof pDef.gCx === "number") ? pDef.gCx : 0.5,
        gFull: pDef.gFull ? 1 : 0,
        spFull: pDef.spFull ? 1 : 0,
        gs: (typeof pDef.gs === "number") ? pDef.gs : 1,
        gy: (typeof pDef.gy === "number") ? pDef.gy : 0,
        img: null,
        _imgWhite: null,
        get imgWhite() {
          if (!this._imgWhite && this.ready && this.img) {
            this._imgWhite = buildSilhouetteCanvas(this.img);
          }
          return this._imgWhite;
        }
      };
      bySrc.set(pDef.src, poseObj);
      loadPoseImage(poseObj);
    }
    poses[pName] = poseObj;
  }

  const vRows = 24;
  const vCols = Math.max(12, Math.round(vRows * (cfg.poses.idle.w / cfg.poses.idle.h)));
  const cX = cfg.cheekX || 0.22;
  const cY = cfg.cheekY || 0.55;

  const sprObj = {
    isV2: true,
    idx: index,
    id: cfg.id,
    name: cfg.name,
    refH: cfg.refH,
    cheekX: cX,
    cheekY: cY,
    colors: cfg.colors,
    thumb: cfg.thumb,
    poses,
    cols: vCols,
    rows: vRows,
    eyeL: [vCols * 0.35, vRows * (1 - cY)],
    eyeR: [vCols * 0.65, vRows * (1 - cY)],
    mouth: [vCols * 0.5, vRows * (1 - cY + 0.1)],
    cheek: [vCols * (0.5 - cX), vRows * (1 - cY)],
    eyeR_: 0.3,
    eyeColor: "#000000",
    get img() {
      return (poses.idle && poses.idle.img) || null;
    },
    get imgWhite() {
      return (poses.idle && poses.idle.imgWhite) || null;
    },
    getPose(name) {
      const isReady = p => p && p.ready && !p.isBlank && p.img && p.img.width > 0;
      if (isReady(poses[name])) return poses[name];

      if (name.startsWith('atk') || name.startsWith('attack') || name === 'bananaSling') {
        if (isReady(poses.attack)) return poses.attack;
        if (isReady(poses.attack2)) return poses.attack2;
        if (isReady(poses.attack1)) return poses.attack1;
        if (isReady(poses.atkFollow)) return poses.atkFollow;
        if (isReady(poses.atkWindup)) return poses.atkWindup;
      }

      if (name.startsWith('rockStun') || name === 'dizzy') {
        if (isReady(poses.rockStun2)) return poses.rockStun2;
        if (isReady(poses.rockStun)) return poses.rockStun;
        if (isReady(poses.dizzy)) return poses.dizzy;
      }

      if (name === 'spFollow' || name === 'spPose') {
        if (isReady(poses.spPose)) return poses.spPose;
        if (isReady(poses.spFollow)) return poses.spFollow;
        if (isReady(poses.attack)) return poses.attack;
      }

      if (isReady(poses.idle)) return poses.idle;

      for (const p of Object.values(poses)) {
        if (isReady(p)) return p;
      }

      return (isReady(poses[name]) ? poses[name] : (isReady(poses.idle) ? poses.idle : (poses[name] || poses.idle)));
    }
  };

  SPRITE_CACHE[index] = sprObj;
  return sprObj;
}

// Resolve when an enemy's core poses (idle/attack/dizzy) have decoded, so
// mode fights can wait for art instead of starting with a spinner/blank.
// Errors and timeouts resolve too — never block a fight forever.
export function whenV2SpriteReady(index, timeoutMs = 3500) {
  const spr = getV2Sprite(index);
  if (!spr || !spr.poses) return Promise.resolve(false);
  const core = ['idle', 'attack', 'dizzy'].map((k) => spr.poses[k]).filter(Boolean);
  const done = () => core.every((pose) => pose.ready || pose.isError);
  if (done()) return Promise.resolve(true);
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => {
      if (done()) return resolve(true);
      if (Date.now() - t0 > timeoutMs) return resolve(false);
      setTimeout(tick, 40);
    };
    tick();
  });
}
