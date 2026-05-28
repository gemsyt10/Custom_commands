const MESSAGE = {
    helpMess: `§m      §l§b Справка §r§m      \n§a!particle {назва}§7 - команда, яка спавнить під вами партикли (Shift, щоб вимкнути)\n§eПриклад:§7 \n!particle heart\n\n§a!tpa {player} §7-надіслати запит на телепортацію\n§a!tpc §7- прийняти вхідний запит на телепортацію\n§a!tpadeny §7- відмінити запит на телепортацію\n\n§a!heal §7- зцілює вас\n§a!feed §7- відновляє голод `,
    activeMess: "§bПривіт! Addon завантажено.",
    onParticle(particle) {
        return `§a Ви активували ефект партиклу ${particle}`
    },
    noEffectMess(particleName) {
        return `§cВибачте, але партикл "§e${particleName}§c" недоступний. Напишіть "§a!particle help§c" для списку!`;
    },
    noPlayer(player) {
        return `§cГравець "${player}" не знайдений на сервері.`;
    },
    
    particleListMess: "§bСписок доступних партиклів:\n§a- totem\n§a- flame\n§a- heart",
    healMess: "§aВи були успішно зціленні",
    feedMess: "§aВи були успішно нагудовані",
    
    // TPA ПОВІДОМЛЕННЯ
    cantSendYou: `§cВи не можете відправити запит самому собі.`,
    youSendRequest(playerName) {
        return `Ви відправили запрос на телепортацію гравцю §6${playerName}`;
    },
    receivingTpaRequest(playerName) {
        return `Вам відправили запрос на телепортацію гравець §6${playerName}`;
    },
    denyOrTpcRequest: `Введіть §a!tpc §fщоб прийняти, або §c!tpadeny §fщоб відхилити.`,
    noRequest: "§cУ вас немає активних запитів на телепортацію.",
    tpcRequestYes(playerName) {
        return `§aВи прийняли запит. §6${playerName} §aтелепортований до вас.`;
    },
    TpcRequestSenderYes(playerName) {
        return `§6${playerName} §aприйняв ваш запит. Телепортація!`;
    },
    noTpaDenyRequests: "§cУ вас немає активних запитів для відхилення.",
    denySenderRequest(playerName) {
        return `§cГравець §6${playerName} §cвідхилив ваш запит на телепортацію.`;
    },
    youDenyRequest(playerName) {
        return `§eВи відхилили запит від §6${playerName}§e.`;
    },
    deActiveParticle: "§cЕфект партиклів вимкнено."
};

export default MESSAGE;
