// Add future episodes here. Use the exact image filename, including extension.
const usualCast = ["Decon Frosty", "Niko Tin", "Tipi Zhanshi", "Nimashet Pryde", "Moo Peng"];
const tiger = "Ta’shkal";
const castByEpisode = {
  1: [...usualCast, tiger],
  2: [...usualCast, tiger],
  3: [...usualCast],
  4: [...usualCast, tiger],
  5: ["Decon Frosty", "Tipi Zhanshi", "Nimashet Pryde", "Moo Peng", "Moogorn Bullring", tiger],
  6: [...usualCast, tiger],
  7: [...usualCast, tiger],
  8: [...usualCast, "Moogorn Bullring", "Marvo Martia", "Dizzy Sneak", "Azoic Walker", "Zeph Haropi", tiger],
  9: [...usualCast],
  10: [...usualCast],
  11: ["Decon Frosty", "Nimashet Pryde"],
  12: ["Decon Frosty", "Azoic Walker", "Mireile Hopedrain", "Vespera Ashward", "Nimashet Pryde"]
};
window.EPISODES = [
[1,'BRD — The Gauntlet','Dungeon','Blackrock Depths','The healer learns that ranged mobs have excellent aim.'],
[2,'Scholomance — The Quest Turn-In','Dungeon','Scholomance','A little too much speed, a little too much daze.'],
[3,'Scholomance — The Gandling Lockdown','Dungeon','Scholomance','Trapped behind a grate with three undead.'],
[4,'Stratholme — Roach Problem','Dungeon','Stratholme','Niko faces an untargetable nuisance.'],
[5,'Ezra Grimm’s Smoke Break','Dungeon','Stratholme','A disastrous pull and a very smug enemy.'],
[6,'The Abomination Pull','Dungeon','Stratholme','Too many abominations, not enough escape routes.'],
[7,'Shaper’s Terrace — Double Cable Failure','Dungeon','Shaper’s Terrace','Three hidden stalkers and two unreliable engineers.'],
[8,'UBRS — The Last Thunderclap','Raid','Upper Blackrock Spire','Ten guildies, zero mana, one costly victory.'],
[9,'Dire Maul — The Overpull Disaster','Dungeon','Dire Maul','A rare book and an expensive repair bill.'],
[10,'The Troll Adventure (Interrupted)','Other','Server maintenance','The ultimate enemy: a server shutdown.'],
[11,'Maraudon — The Blackstone Ring Curse','Solo','Maraudon','The ring drops as soon as Nima arrives. Naturally.'],
[12,'King Mosh — The Tooth of Revenge','Open world','Un’Goro Crater','A failed hunt becomes a five-player revenge mission.']
].map(([id,title,category,location,summary])=>({id,title,category,location,summary,cast:castByEpisode[id] || [],image:`images/comics/episode-${String(id).padStart(2,'0')}.jpeg`,thumb:`images/thumbs/episode-${String(id).padStart(2,'0')}.webp`}));
