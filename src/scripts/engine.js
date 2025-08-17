const state = {
    score: {
        playerScore: 0,
        computerScore: 0,
        scoreBox: document.getElementById('score_points')
    },
    cardSprites : {
        avatar: document.getElementById('card-image'),
        type: document.getElementById('card-type'),
        name: document.getElementById('card-name')
    },
    fieldCards: {
        player: document.getElementById('player-field-card'),
        computer: document.getElementById('computer-field-card')
    },
    actions : {
        button: document.getElementById('next-duel')
    },
    playerSides : {
        player1: "player-cards",
        player1Box: document.querySelector("#player-cards"),
        player2: "computer-cards",
        player2Box: document.querySelector("#computer-cards")
    }
}

const pathImages = "./src/assets/icons/"

const cardData = [
    {
        id: 0,
        name: "Blue Eyes White Dragon",
        type: "Paper",
        imgSrc: `${pathImages}dragon.png`,
        winOf: [1],
        loseOf: [2]
    },
    {
        id: 1,
        name: "Dark Magician",
        type: "Rock",
        imgSrc: `${pathImages}magician.png`,
        winOf: [2],
        loseOf: [0]
    },
    {
        id: 2,
        name: "Exodia",
        type: "Scissors",
        imgSrc: `${pathImages}exodia.png`,
        winOf: [0],
        loseOf: [1]
    }
];

//* Gera um número aleatório de 0 a 1 e multiplica pelo tamanho da lista de cartas, fazendo com que sempre retorne um index válido
async function getRandomCardId() {
    const randomIndex = Math.floor(Math.random() * cardData.length)
    return randomIndex
}

//* Cria a imagem da carta
async function createCardImage(idCard, fieldSide) {
    const cardImage = document.createElement("img");
    cardImage.setAttribute("height", "100px");
    cardImage.setAttribute("src", "./src/assets/icons/card-back.png");
    cardImage.setAttribute("data-id", idCard);
    cardImage.classList.add("card");

    if (fieldSide === state.playerSides.player1) {
        cardImage.addEventListener("click", () => {
            setCardsField(cardImage.getAttribute("data-id"));
        })

        cardImage.addEventListener("mouseover", () => {
            drawSelectedCard(idCard);
        })
    }   
    
    return cardImage
}

//* Coloca as cartas selecionadas em jogo
async function setCardsField(cardId) {
    await removeAllCardsImages();
    
    let computerCardId = await getRandomCardId();

    showHiddenCardFieldsImages(true);

    drawCardsInField(cardId, computerCardId);

    let duelResults = await checkDuelResults(cardId, computerCardId);

    await updateScore();
    await drawButton(duelResults);
}

//* Altera os valores do score
async function updateScore() {
    state.score.scoreBox.innerText = `Win : ${state.score.playerScore} | Lose : ${state.score.computerScore}`
}

//* Exibe o botão para duelar novamente, com o resultado do duelo atual
async function drawButton(text) {
    state.actions.button.innerText = text;
    state.actions.button.style.display = "block";
}

//* Checa o resultado do duelo
async function checkDuelResults(playerCardId, computerCardId) {
    let duelResults = "DRAW";
    let playerCard = cardData[playerCardId];

    if (playerCard.winOf.includes(computerCardId)) {
        duelResults = "WIN";
        state.score.playerScore++;
    }

    if (playerCard.loseOf.includes(computerCardId)) {
        duelResults = "LOSE";
        state.score.computerScore++;
    }
    
    await playAudio(duelResults.toLowerCase())

    return duelResults
}

//* Exibe as cartas escolhidas no meio
async function drawCardsInField(cardId, computerCardId) {
    state.fieldCards.player.src = cardData[cardId].imgSrc;
    state.fieldCards.computer.src = cardData[computerCardId].imgSrc;
}

//* Exibe ou Esconde as cartas do meio
async function showHiddenCardFieldsImages(value) {
    if (value === true) {
        state.fieldCards.player.style.display = "block";
        state.fieldCards.computer.style.display = "block";
    }

    if (value === false) {
        state.fieldCards.player.style.display = "none";
        state.fieldCards.computer.style.display = "none";
    }
}

//* Esconde as cartas da mão após uma ser selecionada
async function removeAllCardsImages() {
    let { player1Box, player2Box } = state.playerSides;

    let imgElements = player1Box.querySelectorAll("img");
    imgElements.forEach((img) => img.remove())
    
    imgElements = player2Box.querySelectorAll("img")
    imgElements.forEach((img) => img.remove())

}

//* Mostra a carta que está sendo selecionada
async function drawSelectedCard(index) {
    state.cardSprites.avatar.src = cardData[index].imgSrc;
    state.cardSprites.name.innerText = cardData[index].name;
    state.cardSprites.type.innerText = "Attribute : " + cardData[index].type;
}

//* Entrega as cartas aos usuários, de forma aleatória
async function drawCards(cardNumbers, fieldSide) {
    for (let i = 0; i < cardNumbers; i++) {
        const randomIdCard = await getRandomCardId();
        const cardImage = await createCardImage(randomIdCard, fieldSide);

        document.getElementById(fieldSide).appendChild(cardImage);
    }    
}

//* Reseta a configuração padrão após iniciar novo duelo
async function resetDuel() {
    hiddenCardDetails();
    state.actions.button.style.display = "none";

    state.fieldCards.player.style.display = "none";
    state.fieldCards.computer.style.display = "none";

    init();
}

//* Aciona um áudio no final da batalha, dependendo do resultado
async function playAudio(status) {
    const audio = new Audio(`./src/assets/audios/${status}.wav`)
    
    try {
        audio.play();
    } catch {}
}

//* Esconde os detalhes da carta jogada
async function hiddenCardDetails() {
    state.cardSprites.avatar.src = "";
    state.cardSprites.name.innerText = "";
    state.cardSprites.type.innerText = "";
}

//* Inicia o jogo
function init() {
    showHiddenCardFieldsImages(false);
    
    drawCards(5, state.playerSides.player1);
    drawCards(5, state.playerSides.player2);

    const bgm = document.getElementById("bgm");
    bgm.play();
}

init();