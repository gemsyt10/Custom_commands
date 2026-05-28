import * as mc from "@minecraft/server";
import MESSAGE from "./message.js"; // Переконайтеся, що назва файлу збігається!

// Сховище для активних інтервалів гравців
const activeIntervals = new Map();

// Обробка чату
mc.world.afterEvents.chatSend.subscribe((data) => {
    const player = data.sender;
    const message = data.message.trim();

    // 1. КОМАНДА !help
    if (message === "!help") {
        player.sendMessage(MESSAGE.helpMess);
    }
    
    // 2. КОМАНДА !feed
    else if (message === "!feed") {
        player.runCommand("effect @s saturation 1 4 true");
        player.sendMessage(MESSAGE.feedMess);
    }
    
    // 3. КОМАНДА !heal
    else if (message === "!heal") {
        player.runCommand("effect @s instant_health 1 4 true"); // Виправлено: as -> @s
        player.sendMessage(MESSAGE.healMess);
    }
    
    // 4. КОМАНДА !particle help
    else if (message === "!particle help") {
        player.sendMessage(MESSAGE.particleListMess); 
    }
    
    // 5. КОМАНДА !particle [назва]
    else if (message.startsWith("!particle ")) {
        const particleInCmd = message.replace("!particle ", "").trim();
        
        // Встановлюємо динамічну властивість
        player.setDynamicProperty(particleInCmd, true);
        if(particleInCmd == "totem" || particleInCmd == "heart" || particleInCmd == "flame") {
            player.sendMessage(MESSAGE.onParticle(particleInCmd))
        }
    // Запускаємо спавн
        spawnParticle(particleInCmd, player);
    }
    
    // 6. НАДІСЛАННЯ ЗАПИТУ (!tpa [нік])
    else if (message.startsWith("!tpa ")) {
        const targetName = message.replace("!tpa ", "").trim();
        
        const playerToTpa = mc.world.getAllPlayers().find(p => p.name === targetName);

        if (!playerToTpa) {
            player.sendMessage(MESSAGE.noPlayer(targetName));
            return;
        }

        if (playerToTpa.name === player.name) {
            player.sendMessage(MESSAGE.cantSendYou);
            return;
        }

        playerToTpa.runCommand(`tag @s add "tpa:${player.name}"`);

        player.sendMessage(MESSAGE.youSendRequest(playerToTpa.name)); // Виправлено передачу імені
        playerToTpa.sendMessage(MESSAGE.receivingTpaRequest(player.name));
        playerToTpa.sendMessage(MESSAGE.denyOrTpcRequest);
        
        playerToTpa.runCommand("playsound note.harp @s ~ ~ ~ 1 1.0");
    } 
    
    // 7. ПРИЙНЯТТЯ ЗАПИТУ (!tpc)
    else if (message.startsWith("!tpc")) {
        const allTags = player.getTags();
        let mainTag = "";

        for (const tag of allTags) {
            if (tag.startsWith("tpa:")) {
                mainTag = tag;
                break;
            }
        }

        if (mainTag === "") {
            player.sendMessage(MESSAGE.noRequest);
            return;
        }

        const playerTpcName = mainTag.replace("tpa:", "");
        const playerTpc = mc.world.getAllPlayers().find(p => p.name === playerTpcName);

        if (!playerTpc) {
            player.sendMessage(MESSAGE.playerNotFound || "§cГравець не знайдений.");
            player.runCommand(`tag @s remove "${mainTag}"`);
            return;
        }

        // Безпечний телепорт через native API замість ламаної команди tp
        playerTpc.teleport(player.location);
        
        player.sendMessage(MESSAGE.tpcRequestYes(playerTpc.name));
        playerTpc.sendMessage(MESSAGE.TpcRequestSenderYes(player.name));

        player.runCommand(`tag @s remove "${mainTag}"`);
    }

    // 8. ВІДХИЛЕННЯ ЗАПИТУ (!tpadeny)
    else if (message.startsWith("!tpadeny")) {
        const allTags = player.getTags();
        let mainTag = "";

        for (const tag of allTags) {
            if (tag.startsWith("tpa:")) {
                mainTag = tag;
                break;
            }
        }

        if (mainTag === "") {
            player.sendMessage(MESSAGE.noTpaDenyRequests);
            return;
        }

        const playerTpcName = mainTag.replace("tpa:", "");
        const playerTpc = mc.world.getAllPlayers().find(p => p.name === playerTpcName);

        if (playerTpc) {
            playerTpc.sendMessage(MESSAGE.denySenderRequest(player.name));
        }

        player.sendMessage(MESSAGE.youDenyRequest(playerTpcName)); // Виправлено: додано MESSAGE.
        
        player.runCommand(`tag @s remove "${mainTag}"`);
    }
});


// Автоматичне очищення TPA тегів кожні 60 секунд (Виправлено runTimeout -> runInterval)
mc.system.runInterval(() => {
    for (let player of mc.world.getAllPlayers()) {
        const allTags = player.getTags();
        const tpaTags = allTags.filter(tag => tag.startsWith("tpa:"));
        
        for (let i = 0; i < tpaTags.length; i++) {
            player.runCommand(`tag @s remove "${tpaTags[i]}"`);
        }
    }
}, 1200);

// Подія першого спавну гравця
mc.world.afterEvents.playerSpawn.subscribe((data) => {
    const player = data.player;
    if (data.initialSpawn === true) {
        player.sendMessage(MESSAGE.activeMess);
    }
});

console.warn("Аддон запущен by gems");


function spawnParticle(particle, player) {
    const particleList = {
        totem: "minecraft:totem_particle",
        flame: "minecraft:basic_flame_particle",
        heart: "minecraft:heart_particle"
    };

    if (!particleList[particle]) {
        player.sendMessage(MESSAGE.noEffectMess(particle));
        return; 
    }

    if (activeIntervals.has(player.id)) {
        mc.system.clearRun(activeIntervals.get(player.id));
        activeIntervals.delete(player.id);
    }

    const intervalId = mc.system.runInterval(() => {
        if (!player.isValid()) {
            mc.system.clearRun(intervalId);
            activeIntervals.delete(player.id);
            return;
        }

        let molang = new mc.MolangVariableMap();
        player.dimension.spawnParticle(particleList[particle], player.location, molang);

        if (player.isSneaking) {
            for (let part in particleList) {
                player.setDynamicProperty(part, false);
            }
            
            mc.system.clearRun(intervalId);
            activeIntervals.delete(player.id);
            
            player.sendMessage(MESSAGE.deActiveParticle);
        }
    }, 6);

    activeIntervals.set(player.id, intervalId);
    }
          
