// Add future episodes here. Use the exact image filename, including extension.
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
].map(([id,title,category,location,summary])=>({id,title,category,location,summary,image:`images/comics/episode-${String(id).padStart(2,'0')}.jpeg`,thumb:`images/thumbs/episode-${String(id).padStart(2,'0')}.webp`}));
