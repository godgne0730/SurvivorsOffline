// RO Survivors 1.0, build 7e733d390. Enemy timing and loot tables.
export const arenaBosses = [
  "eclipse",
  "toad",
  "dragon_fly",
  "vocal",
  "mastering",
  "tarou_bite",
  "tarou_plague",
  "tarou_burrow",
  "golden_thief_bug",
  "ghostring",
  "penomena",
  "drake",
  "deviace",
  "strouf",
  "king_dramoh",
  "kraken",
  "angeling",
  "deviling",
  "vagabond_wolf",
  "eddga",
  "skeleton_general",
  "cat_o_nine_tail",
  "hyegun",
  "moonlight",
  "dancing_dragon",
  "live_peach_tree",
  "wanderer",
  "wooden_golem",
  "rice_cake_boy",
  "spring_rabbit",
  "bacsojin",
  "dark_snake_lord",
  "gef_argiope",
  "kobold_axe",
  "kobold_hammer",
  "kobold_mace",
  "kobold_leader",
  "goblin_leader",
  "goblin_king",
  "high_orc"
];
export const monsters = {
  "gef_argiope": {
    "id": "gef_argiope",
    "name": "艾吉歐蜈蚣",
    "level": 33,
    "hp": 270000,
    "speed": 85,
    "damage": 60,
    "exp": 750,
    "radius": 34,
    "boss": "mini",
    "scale": 1.7,
    "tint": 11571400,
    "sprite": "argiope"
  },
  "kobold_axe": {
    "id": "kobold_axe",
    "name": "犬妖三兄弟・斧",
    "level": 33,
    "hp": 300000,
    "speed": 110,
    "damage": 60,
    "exp": 450,
    "radius": 28,
    "boss": "mini",
    "scale": 1.8,
    "sprite": "kobold",
    "group": "kobold",
    "aura": 16738890
  },
  "kobold_hammer": {
    "id": "kobold_hammer",
    "name": "犬妖三兄弟・槌",
    "level": 33,
    "hp": 300000,
    "speed": 95,
    "damage": 64,
    "exp": 450,
    "radius": 28,
    "boss": "mini",
    "scale": 1.8,
    "sprite": "kobold_2",
    "group": "kobold",
    "aura": 14197322
  },
  "kobold_mace": {
    "id": "kobold_mace",
    "name": "犬妖三兄弟・棍",
    "level": 33,
    "hp": 300000,
    "speed": 105,
    "damage": 62,
    "exp": 450,
    "radius": 28,
    "boss": "mini",
    "scale": 1.8,
    "sprite": "kobold_3",
    "group": "kobold",
    "aura": 8042751
  },
  "goblin_1": {
    "id": "goblin_1",
    "name": "刺刀哥布靈",
    "level": 34,
    "hp": 4000,
    "speed": 110,
    "damage": 38,
    "exp": 24,
    "radius": 17,
    "sprite": "goblin"
  },
  "goblin_2": {
    "id": "goblin_2",
    "name": "鏈錘哥布靈",
    "level": 34,
    "hp": 4450,
    "speed": 100,
    "damage": 40,
    "exp": 24,
    "radius": 17
  },
  "goblin_3": {
    "id": "goblin_3",
    "name": "大斧哥布靈",
    "level": 35,
    "hp": 4050,
    "speed": 95,
    "damage": 41,
    "exp": 25,
    "radius": 17
  },
  "goblin_4": {
    "id": "goblin_4",
    "name": "鎯頭哥布靈",
    "level": 36,
    "hp": 5150,
    "speed": 105,
    "damage": 46,
    "exp": 26,
    "radius": 17
  },
  "goblin_5": {
    "id": "goblin_5",
    "name": "刺錘哥布靈",
    "level": 37,
    "hp": 6950,
    "speed": 100,
    "damage": 52,
    "exp": 26,
    "radius": 17
  },
  "goblin_king": {
    "id": "goblin_king",
    "name": "國王哥布靈",
    "level": 37,
    "hp": 2475000,
    "speed": 110,
    "damage": 94,
    "exp": 1800,
    "radius": 44,
    "boss": "mvp",
    "scale": 1.5
  }
};
export const regions = {
  "geffen": {
    "map": "gef_fild08",
    "start": [
      190,
      119
    ],
    "bgm": "geffen",
    "bosses": [
      {
        "t": 180,
        "id": "gef_argiope"
      },
      {
        "t": 360,
        "id": "kobold_axe"
      },
      {
        "t": 360,
        "id": "kobold_hammer"
      },
      {
        "t": 360,
        "id": "kobold_mace"
      },
      {
        "t": 540,
        "id": "kobold_leader"
      }
    ],
    "runLength": 540,
    "waves": [
      {
        "from": 0,
        "to": 60,
        "pool": [
          "coco",
          "petite"
        ],
        "perSecond": 1.2,
        "maxAlive": 55
      },
      {
        "from": 60,
        "to": 120,
        "pool": [
          "coco",
          "petite",
          "flora",
          "petite_sky"
        ],
        "perSecond": 2,
        "maxAlive": 97
      },
      {
        "from": 120,
        "to": 210,
        "pool": [
          "petite",
          "petite_sky",
          "flora",
          "argos",
          "kobold"
        ],
        "perSecond": 2.8,
        "maxAlive": 138
      },
      {
        "from": 210,
        "to": 300,
        "pool": [
          "argos",
          "kobold",
          "kobold_2",
          "kobold_archer"
        ],
        "perSecond": 3.6,
        "maxAlive": 193
      },
      {
        "from": 300,
        "to": 390,
        "pool": [
          "kobold",
          "kobold_2",
          "kobold_3",
          "kobold_archer"
        ],
        "perSecond": 4.6,
        "maxAlive": 248
      },
      {
        "from": 390,
        "to": 540,
        "pool": [
          "kobold_2",
          "kobold_3",
          "kobold_archer",
          "argos"
        ],
        "perSecond": 5.6,
        "maxAlive": 300
      }
    ],
    "mobGear": {
      "argos": [
        {
          "id": 2329,
          "rate": 15.0
        },
        {
          "id": 2406,
          "rate": 5.0
        },
        {
          "id": 2321,
          "rate": 5.0
        }
      ],
      "coco": [
        {
          "id": 2402,
          "rate": 25.0
        },
        {
          "id": 2502,
          "rate": 20.0
        },
        {
          "id": 2296,
          "rate": 10.0
        }
      ],
      "flora": [
        {
          "id": 2253,
          "rate": 3.0
        },
        {
          "id": 2291,
          "rate": 3.0
        }
      ],
      "gef_argiope": [
        {
          "id": 2252,
          "rate": 200.0
        },
        {
          "id": 2607,
          "rate": 3000.0
        }
      ],
      "kobold": [
        {
          "id": 2104,
          "rate": 5.0
        },
        {
          "id": 1416,
          "rate": 2.0
        }
      ],
      "kobold_2": [
        {
          "id": 2114,
          "rate": 3.0
        },
        {
          "id": 1452,
          "rate": 3.0
        }
      ],
      "kobold_3": [
        {
          "id": 1355,
          "rate": 5.0
        },
        {
          "id": 2316,
          "rate": 3.0
        }
      ],
      "kobold_archer": [
        {
          "id": 1718,
          "rate": 5.0
        },
        {
          "id": 2604,
          "rate": 3.0
        }
      ],
      "kobold_axe": [
        {
          "id": 5017,
          "rate": 100.0
        },
        {
          "id": 1452,
          "rate": 50.0
        }
      ],
      "kobold_hammer": [
        {
          "id": 2260,
          "rate": 100.0
        },
        {
          "id": 1355,
          "rate": 50.0
        }
      ],
      "kobold_leader": [
        {
          "id": 1416,
          "rate": 6.0
        },
        {
          "id": 1613,
          "rate": 2.0
        }
      ],
      "kobold_mace": [
        {
          "id": 2110,
          "rate": 100.0
        },
        {
          "id": 1513,
          "rate": 50.0
        }
      ],
      "petite": [
        {
          "id": 1416,
          "rate": 150.0
        },
        {
          "id": 2330,
          "rate": 20.0
        }
      ],
      "petite_sky": [
        {
          "id": 2276,
          "rate": 5.0
        },
        {
          "id": 5012,
          "rate": 3.0
        }
      ]
    }
  },
  "goblin_camp": {
    "map": "gef_fild09_sur",
    "start": [
      200,
      186
    ],
    "bgm": "geffen",
    "bosses": [
      {
        "t": 180,
        "id": "goblin_leader"
      },
      {
        "t": 390,
        "id": "goblin_king"
      }
    ],
    "runLength": 540,
    "waves": [
      {
        "from": 0,
        "to": 60,
        "pool": [
          "goblin_1",
          "goblin_2"
        ],
        "perSecond": 1.2,
        "maxAlive": 55
      },
      {
        "from": 60,
        "to": 120,
        "pool": [
          "goblin_1",
          "goblin_2",
          "goblin_3"
        ],
        "perSecond": 2,
        "maxAlive": 97
      },
      {
        "from": 120,
        "to": 210,
        "pool": [
          "goblin_1",
          "goblin_2",
          "goblin_3",
          "goblin_4"
        ],
        "perSecond": 2.8,
        "maxAlive": 138
      },
      {
        "from": 210,
        "to": 300,
        "pool": [
          "goblin_2",
          "goblin_3",
          "goblin_4",
          "goblin_archer"
        ],
        "perSecond": 3.6,
        "maxAlive": 193
      },
      {
        "from": 300,
        "to": 390,
        "pool": [
          "goblin_2",
          "goblin_3",
          "goblin_4",
          "goblin_5",
          "goblin_archer"
        ],
        "perSecond": 4.6,
        "maxAlive": 248
      },
      {
        "from": 390,
        "to": 540,
        "pool": [
          "goblin_3",
          "goblin_4",
          "goblin_5",
          "goblin_archer",
          "goblin_1",
          "goblin_steam"
        ],
        "perSecond": 5.6,
        "maxAlive": 300
      }
    ],
    "mobGear": {
      "goblin_1": [
        {
          "id": 2297,
          "rate": 3.0
        },
        {
          "id": 1158,
          "rate": 10.0
        },
        {
          "id": 2335,
          "rate": 5.0
        }
      ],
      "goblin_2": [
        {
          "id": 5010,
          "rate": 3.0
        },
        {
          "id": 1158,
          "rate": 10.0
        },
        {
          "id": 2297,
          "rate": 3.0
        },
        {
          "id": 2314,
          "rate": 3.0
        }
      ],
      "goblin_3": [
        {
          "id": 2275,
          "rate": 3.0
        },
        {
          "id": 5088,
          "rate": 15.0
        },
        {
          "id": 2505,
          "rate": 3.0
        },
        {
          "id": 2280,
          "rate": 3.0
        }
      ],
      "goblin_4": [
        {
          "id": 5087,
          "rate": 15.0
        },
        {
          "id": 2263,
          "rate": 3.0
        },
        {
          "id": 1508,
          "rate": 10.0
        },
        {
          "id": 2314,
          "rate": 3.0
        },
        {
          "id": 2251,
          "rate": 3.0
        }
      ],
      "goblin_5": [
        {
          "id": 1607,
          "rate": 15.0
        },
        {
          "id": 5089,
          "rate": 15.0
        },
        {
          "id": 2505,
          "rate": 3.0
        },
        {
          "id": 2320,
          "rate": 3.0
        }
      ],
      "goblin_archer": [
        {
          "id": 1704,
          "rate": 25.0
        },
        {
          "id": 2297,
          "rate": 3.0
        },
        {
          "id": 2411,
          "rate": 5.0
        },
        {
          "id": 2214,
          "rate": 3.0
        }
      ],
      "goblin_king": [
        {
          "id": 2235,
          "rate": 6.0
        },
        {
          "id": 1460,
          "rate": 2.0
        }
      ],
      "goblin_leader": [
        {
          "id": 5090,
          "rate": 300.0
        },
        {
          "id": 5113,
          "rate": 100.0
        },
        {
          "id": 2617,
          "rate": 150.0
        }
      ],
      "goblin_steam": [
        {
          "id": 2205,
          "rate": 5.0
        },
        {
          "id": 1508,
          "rate": 10.0
        },
        {
          "id": 2307,
          "rate": 3.0
        }
      ]
    }
  }
};
export const aliases = {
  "gef_argiope": "argiope",
  "kobold_axe": "kobold",
  "kobold_hammer": "kobold_2",
  "kobold_mace": "kobold_3",
  "goblin_king": "goblin_king_t",
  "goblin_1": "goblin_1_t",
  "goblin_2": "goblin_2_t",
  "goblin_3": "goblin_3_t",
  "goblin_4": "goblin_4_t",
  "goblin_5": "goblin_5_t"
};
