// Classic desktop monster records, keyed by the IDs actually spawned by this client.
// https://github.com/rathena/rathena/blob/e4bde2b65e52099696e8526f3fd5043896b7ab0b/db/pre-re/mob_db.yml
// Renewal-only sea monsters (2198, 2202, 2206):
// https://github.com/rathena/rathena/blob/e4bde2b65e52099696e8526f3fd5043896b7ab0b/db/re/mob_db.yml
// Louyang uses the live dungeon spawns 1630/1631 for White Lady and Green Maiden:
// https://github.com/rathena/rathena/blob/e4bde2b65e52099696e8526f3fd5043896b7ab0b/npc/pre-re/mobs/dungeons/lou_dun.txt
// Goblin King (20118): https://www.divine-pride.net/database/monster/20118/goblin-king
export const monsterAttributes = Object.create(null);

function register(ids, race, element, elementLv, size) {
  const attributes = {race, element, elementLv, size};
  for (const id of ids.split(' ')) monsterAttributes[id] = attributes;
}

// Skills create servant variants of their original species. The three Tarous, the ink snakes
// (Snake sprite), Geffen's larger Argiope and the three kobold brothers use their base species.
register('poring', 'plant', 'water', 1, 'medium'); // 1002
register('hornet', 'insect', 'wind', 1, 'small'); // 1004
register('familiar', 'brute', 'shadow', 1, 'small'); // 1005
register('fabre', 'insect', 'earth', 1, 'small'); // 1007
register('pupa', 'insect', 'earth', 1, 'small'); // 1008
register('condor', 'brute', 'wind', 1, 'medium'); // 1009
register('willow', 'plant', 'earth', 1, 'medium'); // 1010
register('chonchon', 'insect', 'wind', 1, 'small'); // 1011
register('roda_frog', 'fish', 'water', 1, 'medium'); // 1012
register('wolf', 'brute', 'earth', 1, 'medium'); // 1013
register('spore', 'plant', 'water', 1, 'medium'); // 1014
register('zombie', 'undead', 'undead', 1, 'medium'); // 1015
register('skel_archer', 'undead', 'undead', 1, 'medium'); // 1016
register('creamy', 'insect', 'wind', 1, 'small'); // 1018
register('mandragora', 'plant', 'earth', 3, 'medium'); // 1020
register('orc_warrior', 'demihuman', 'earth', 1, 'medium'); // 1023
register('worm_tail', 'plant', 'earth', 1, 'medium'); // 1024
register('snake ink_snake ink_serpent', 'brute', 'earth', 1, 'medium'); // 1025
register('munak', 'undead', 'undead', 1, 'medium'); // 1026
register('skel_soldier', 'undead', 'undead', 1, 'medium'); // 1028
register('isis', 'demon', 'shadow', 1, 'large'); // 1029
register('poporing', 'plant', 'poison', 1, 'medium'); // 1031
register('verit', 'undead', 'undead', 1, 'medium'); // 1032
register('elder_willow', 'plant', 'fire', 2, 'medium'); // 1033
register('thara_frog', 'fish', 'water', 2, 'medium'); // 1034
register('hunter_fly', 'insect', 'wind', 2, 'small'); // 1035
register('ghoul', 'undead', 'undead', 2, 'medium'); // 1036
register('side_winder', 'brute', 'poison', 1, 'medium'); // 1037
register('osiris', 'undead', 'undead', 4, 'medium'); // 1038
register('baphomet', 'demon', 'shadow', 3, 'large'); // 1039
register('mummy', 'undead', 'undead', 2, 'medium'); // 1041
register('obeaune', 'fish', 'water', 2, 'medium'); // 1044
register('peco_egg', 'formless', 'neutral', 3, 'small'); // 1047
register('thief_bug_egg', 'insect', 'shadow', 1, 'small'); // 1048
register('picky', 'brute', 'fire', 1, 'small'); // 1049
register('thief_bug', 'insect', 'neutral', 3, 'small'); // 1051
register('rocker', 'insect', 'earth', 1, 'medium'); // 1052
register('thief_bug_female', 'insect', 'shadow', 1, 'medium'); // 1053
register('smokie', 'brute', 'earth', 1, 'small'); // 1056
register('bigfoot', 'brute', 'earth', 1, 'large'); // 1060
register('lunatic', 'brute', 'neutral', 3, 'small'); // 1063
register('strouf', 'fish', 'water', 3, 'large'); // 1065
register('vadon', 'fish', 'water', 1, 'small'); // 1066
register('cornutus', 'fish', 'water', 1, 'small'); // 1067
register('hydra', 'plant', 'water', 2, 'small'); // 1068
register('sword_fish', 'fish', 'water', 2, 'large'); // 1069
register('kukre', 'fish', 'water', 1, 'small'); // 1070
register('pirate_skel', 'undead', 'undead', 1, 'medium'); // 1071
register('skeleton', 'undead', 'undead', 1, 'medium'); // 1076
register('poison_spore', 'plant', 'poison', 1, 'medium'); // 1077
register('golden_thief_bug', 'insect', 'fire', 2, 'large'); // 1086
register('orc_hero', 'demihuman', 'earth', 2, 'large'); // 1087
register('vocal', 'insect', 'earth', 1, 'medium'); // 1088
register('toad', 'fish', 'water', 1, 'medium'); // 1089
register('mastering', 'plant', 'water', 1, 'medium'); // 1090
register('dragon_fly gef_dragon_fly', 'insect', 'wind', 1, 'small'); // 1091
register('vagabond_wolf', 'brute', 'earth', 1, 'medium'); // 1092
register('eclipse', 'brute', 'neutral', 3, 'medium'); // 1093
register('angeling', 'angel', 'holy', 4, 'medium'); // 1096
register('argiope gef_argiope argiope_spawn', 'insect', 'poison', 1, 'large'); // 1099
register('argos', 'insect', 'poison', 1, 'large'); // 1100
register('baphomet_jr', 'demon', 'shadow', 1, 'small'); // 1101
register('coco', 'brute', 'earth', 1, 'small'); // 1104
register('baby_desert_wolf', 'brute', 'fire', 1, 'small'); // 1107
register('deviace', 'fish', 'water', 4, 'medium'); // 1108
register('dokebi', 'demon', 'shadow', 1, 'small'); // 1110
register('drainliar', 'brute', 'shadow', 2, 'small'); // 1111
register('drake', 'undead', 'undead', 1, 'medium'); // 1112
register('drops', 'plant', 'fire', 1, 'medium'); // 1113
register('eddga', 'brute', 'fire', 1, 'large'); // 1115
register('evil_druid', 'undead', 'undead', 4, 'large'); // 1117
register('flora', 'plant', 'earth', 1, 'large'); // 1118
register('ghostring', 'demon', 'ghost', 4, 'medium'); // 1120
register('goblin goblin_1_t goblin_1', 'demihuman', 'wind', 1, 'medium'); // 1122
register('goblin_2_t goblin_2', 'demihuman', 'fire', 1, 'medium'); // 1123
register('goblin_3_t goblin_3', 'demihuman', 'poison', 1, 'medium'); // 1124
register('goblin_4_t goblin_4', 'demihuman', 'earth', 1, 'medium'); // 1125
register('goblin_5_t goblin_5', 'demihuman', 'water', 1, 'medium'); // 1126
register('horong', 'formless', 'fire', 4, 'small'); // 1129
register('khalitzburg', 'undead', 'undead', 1, 'large'); // 1132
register('kobold kobold_axe kobold_runner', 'demihuman', 'wind', 2, 'medium'); // 1133
register('kobold_2 kobold_hammer', 'demihuman', 'poison', 2, 'medium'); // 1134
register('kobold_3 kobold_mace', 'demihuman', 'fire', 2, 'medium'); // 1135
register('marina', 'plant', 'water', 2, 'small'); // 1141
register('marine_sphere', 'plant', 'water', 2, 'small'); // 1142
register('marse', 'fish', 'water', 2, 'small'); // 1144
register('matyr', 'brute', 'shadow', 1, 'medium'); // 1146
register('minorous', 'brute', 'fire', 2, 'large'); // 1149
register('moonlight', 'demon', 'fire', 3, 'medium'); // 1150
register('orc_skeleton', 'undead', 'undead', 1, 'medium'); // 1152
register('orc_zombie', 'undead', 'undead', 1, 'medium'); // 1153
register('petite', 'dragon', 'earth', 1, 'medium'); // 1155
register('petite_sky', 'dragon', 'wind', 1, 'medium'); // 1156
register('phen', 'fish', 'water', 2, 'medium'); // 1158
register('plankton', 'plant', 'water', 3, 'small'); // 1161
register('raydric', 'demihuman', 'shadow', 2, 'large'); // 1163
register('savage_babe', 'brute', 'earth', 1, 'small'); // 1167
register('sohee', 'demon', 'water', 1, 'medium'); // 1170
register('tarou tarou_bite tarou_plague tarou_burrow', 'brute', 'shadow', 1, 'small'); // 1175
register('whisper', 'demon', 'ghost', 3, 'small'); // 1179
register('nine_tail', 'brute', 'fire', 3, 'medium'); // 1180
register('giant_whisper', 'demon', 'ghost', 2, 'small'); // 1186
register('bon_gun', 'undead', 'undead', 1, 'medium'); // 1188
register('orc_archer', 'demihuman', 'earth', 1, 'medium'); // 1189
register('mimic', 'formless', 'neutral', 3, 'medium'); // 1191
register('wraith', 'undead', 'undead', 4, 'large'); // 1192
register('arclouze', 'insect', 'earth', 2, 'medium'); // 1194
register('rideword', 'formless', 'neutral', 3, 'small'); // 1195
register('mysteltainn', 'formless', 'shadow', 4, 'large'); // 1203
register('anolian', 'fish', 'water', 2, 'medium'); // 1206
register('sting', 'formless', 'earth', 3, 'medium'); // 1207
register('wanderer', 'demon', 'wind', 1, 'medium'); // 1208
register('cramp', 'brute', 'poison', 2, 'small'); // 1209
register('iron_fist', 'insect', 'neutral', 3, 'medium'); // 1212
register('high_orc', 'demihuman', 'fire', 2, 'large'); // 1213
register('penomena', 'fish', 'poison', 1, 'medium'); // 1216
register('abysmal_knight', 'demihuman', 'shadow', 4, 'large'); // 1219
register('sasquatch', 'brute', 'neutral', 3, 'large'); // 1243
register('christmas_goblin', 'demihuman', 'wind', 1, 'medium'); // 1245
register('christmas_cookie', 'demihuman', 'holy', 2, 'small'); // 1246
register('antonio', 'plant', 'holy', 3, 'medium'); // 1247
register('cruiser', 'formless', 'neutral', 3, 'medium'); // 1248
register('myst_case', 'formless', 'neutral', 3, 'medium'); // 1249
register('stormy_knight', 'formless', 'wind', 4, 'large'); // 1251
register('hatii', 'brute', 'water', 4, 'large'); // 1252
register('gargoyle', 'demon', 'wind', 3, 'medium'); // 1253
register('pest', 'brute', 'shadow', 2, 'small'); // 1256
register('goblin_archer goblin_archer_t', 'demihuman', 'poison', 1, 'small'); // 1258
register('wind_ghost', 'demon', 'wind', 3, 'medium'); // 1263
register('merman', 'demihuman', 'water', 3, 'medium'); // 1264
register('cookie', 'demihuman', 'neutral', 3, 'small'); // 1265
register('bloody_knight', 'formless', 'shadow', 4, 'large'); // 1268
register('dark_lord', 'demon', 'undead', 4, 'large'); // 1272
register('orc_lady', 'demihuman', 'earth', 2, 'medium'); // 1273
register('alice', 'demihuman', 'neutral', 3, 'medium'); // 1275
register('raydric_archer', 'demon', 'shadow', 2, 'medium'); // 1276
register('greatest_general', 'formless', 'fire', 2, 'medium'); // 1277
register('goblin_steam goblin_steamrider', 'demihuman', 'wind', 2, 'medium'); // 1280
register('kobold_archer', 'demihuman', 'fire', 1, 'small'); // 1282
register('skeleton_general', 'undead', 'undead', 1, 'medium'); // 1290
register('killer_mantis', 'insect', 'earth', 1, 'medium'); // 1294
register('kobold_leader', 'demihuman', 'wind', 2, 'medium'); // 1296
register('ancient_mummy', 'undead', 'undead', 2, 'medium'); // 1297
register('goblin_leader', 'demihuman', 'wind', 1, 'medium'); // 1299
register('dark_illusion dark_illusion_servant', 'demon', 'undead', 4, 'large'); // 1302
register('leib_olmai', 'brute', 'earth', 1, 'large'); // 1306
register('cat_o_nine_tail', 'demon', 'fire', 3, 'medium'); // 1307
register('turtle_general', 'brute', 'earth', 2, 'large'); // 1312
register('permeter permeter_servant', 'brute', 'neutral', 2, 'medium'); // 1314
register('assulter assulter_servant', 'demihuman', 'wind', 2, 'medium'); // 1315
register('solider solider_servant', 'brute', 'earth', 2, 'medium'); // 1316
register('heater heater_servant', 'brute', 'fire', 2, 'medium'); // 1318
register('freezer freezer_servant', 'brute', 'water', 2, 'medium'); // 1319
register('dragon_tail', 'insect', 'wind', 2, 'medium'); // 1321
register('spring_rabbit', 'brute', 'earth', 2, 'medium'); // 1322
register('the_paper', 'formless', 'neutral', 3, 'medium'); // 1375
register('kapha', 'fish', 'water', 1, 'medium'); // 1406
register('rice_cake_boy dumpling_child', 'demihuman', 'neutral', 1, 'small'); // 1409
register('live_peach_tree enchanted_peach_tree', 'plant', 'earth', 2, 'medium'); // 1410
register('dark_snake_lord evil_snake_lord', 'brute', 'ghost', 3, 'large'); // 1418
register('stone_shooter', 'plant', 'fire', 3, 'medium'); // 1495
register('wooden_golem', 'plant', 'earth', 4, 'large'); // 1497
register('hyegun', 'undead', 'undead', 2, 'medium'); // 1512
register('dancing_dragon zhu_po_long', 'dragon', 'wind', 2, 'medium'); // 1514
register('baby_hatii', 'brute', 'water', 2, 'medium'); // 1515
register('deviling', 'demon', 'shadow', 4, 'medium'); // 1582
register('leaf_cat', 'brute', 'earth', 1, 'small'); // 1586
register('teddy_bear', 'formless', 'neutral', 3, 'small'); // 1622
register('bacsojin white_lady', 'demihuman', 'wind', 3, 'large'); // 1630
register('chung_e green_maiden', 'demihuman', 'wind', 2, 'medium'); // 1631
register('orc_baby', 'demihuman', 'earth', 1, 'small'); // 1686
register('snowier', 'formless', 'water', 2, 'large'); // 1775
register('siroma', 'formless', 'water', 3, 'small'); // 1776
register('ice_titan', 'formless', 'water', 3, 'large'); // 1777
register('gazeti', 'demon', 'water', 1, 'medium'); // 1778
register('king_dramoh', 'fish', 'water', 2, 'large'); // 2198
register('kraken', 'fish', 'water', 4, 'large'); // 2202
register('kraken_leg', 'fish', 'water', 3, 'large'); // 2206
register('goblin_king_t goblin_king', 'demihuman', 'wind', 3, 'medium'); // 20118

// Survivors-specific objects keep the upstream element and size. Their level defaults to 1.
// The egg inherits Argiope's poison element but uses its original small size.
register('ride_totem t3_totem', 'formless', 'earth', 1, 'medium');
register('ride_caster t3_caster', 'demihuman', 'shadow', 1, 'medium');
register('ride_banner kobold_banner', 'formless', 'neutral', 1, 'medium');
register('argiope_egg', 'insect', 'poison', 1, 'small');

// Classic Niflheim and Abyss Lake records (1373, 1503–1510 and 1713–1721).
register('lord_of_death', 'demon', 'shadow', 3, 'large');
register('gibbet', 'demon', 'shadow', 1, 'large');
register('dullahan', 'undead', 'undead', 2, 'medium');
register('loli_ruri', 'demon', 'shadow', 4, 'large');
register('disguise', 'demon', 'earth', 4, 'medium');
register('bloody_murderer', 'demihuman', 'shadow', 3, 'large');
register('quve lude quve_servant lude_servant', 'undead', 'undead', 1, 'small');
register('hylozoist', 'demon', 'shadow', 2, 'small');
register('acidus acidus_servant', 'dragon', 'holy', 2, 'large');
register('ferus ferus_servant', 'dragon', 'fire', 2, 'large');
register('novus novus_', 'dragon', 'neutral', 1, 'small');
register('acidus_ acidus__servant', 'dragon', 'wind', 2, 'large');
register('ferus_ ferus__servant', 'dragon', 'earth', 2, 'large');
register('detale', 'dragon', 'shadow', 3, 'large');
register('hydro hydro_servant', 'dragon', 'shadow', 2, 'large');
register('dragon_egg', 'dragon', 'neutral', 2, 'medium');
