# Diretrizes de tradução para pt-BR

Regras para traduzir `en.json` para o português do Brasil. O texto original é sempre o inglês, escrito conforme `GUIDELINES.md`.

## 1. Princípios

- Traduza a regra, não as palavras: a frase em português deve soar natural e dizer exatamente o que a original diz.
- Mantenha os valores, as condições e a ordem dos efeitos. Não acrescente, explique nem omita nada.
- Traduza textos iguais ou com a mesma estrutura sempre da mesma forma.
- Se o texto em inglês for ambíguo ou estiver errado, corrija primeiro o inglês e só depois traduza.
- Quando um texto mudar em inglês, atualize a tradução junto.
- Nunca se dirija ao leitor ("você", "seu").
    - Exceção: as descrições dos inimigos dizem ao jogador como desbloquear o que vem depois, com esta frase: "No MODO PROGRESSÃO, derrote este inimigo para desbloquear SACRIFÍCIO e o inimigo PALADINO."

## 2. Nomes

- Use sempre o nome da tabela de termos aprovados (seção 8). Um nome novo precisa ser aprovado antes de ser usado.
- Nas descrições, escreva o nome exatamente como na tabela, em maiúsculas e com os acentos. Qualquer diferença impede o destaque e a dica do termo.
- Nunca flexione um nome, como AÇÃO em vez de AÇÕES; se a frase pedir outra forma, reescreva-a. O artigo, os adjetivos e o resto da frase é que concordam com ele.
    - Ruim: "Ganha 3 ESTRELA BRANCA.", "Ganha HALOS."
    - Bom: "Ganha 3 ESTRELAS BRANCAS.", "Perde todo o HALO em si.", "Perde toda a HARMONIA em si."
- Um nome sem dono e sem "todo" vem sem artigo quando é objeto do verbo. Com dono, leva artigo.
    - Bom: "Ganha HARMONIA.", "Diminui a FORÇA do oponente."
- Nomes de estados não levam artigo.
    - Bom: "Entra em NÚCLEO UMBRAL.", "Sai de LIMIAR DO EU."
- EM GUARDA é a exceção: escreva "Entra no estado EM GUARDA", para não haver confusão com a ação GUARDA.
- OPACO e ESTILHAÇADO são outra exceção: ficam no singular porque descrevem o elemento, e não os cristais. Onde o inglês diz só "ELEMENTAL CRYSTALS", o português acrescenta "o elemento dos".
    - Inglês: "Sets ELEMENTAL CRYSTALS to SHATTERED."
    - Português: "Define o elemento dos CRISTAIS ELEMENTAIS como ESTILHAÇADO."
- No campo `title`, use maiúscula em cada palavra, menos em artigos, preposições e conjunções: "Começo do Turno", "Manto das Sombras".
- Palavras importantes que não são nomes de entradas levam só a primeira letra maiúscula, como no inglês.

## 3. Verbos

Escreva os efeitos na terceira pessoa do singular do presente, com o sujeito implícito: "Causa", "Ganha", "Entra em".

Cada verbo em inglês tem uma única tradução. Nunca troque um verbo por um sinônimo para evitar repetição, porque a diferença entre eles faz parte da regra.

| Inglês                           | Português                      |
| -------------------------------- | ------------------------------ |
| restores / consumes              | restaura / consome             |
| replenishes / loses              | repõe / perde                  |
| gains / grants                   | ganha / concede                |
| raises / lowers                  | aumenta / diminui              |
| increases / decreases, reduces   | amplia / reduz                 |
| spends / depletes                | gasta / esgota                 |
| burns / extinguishes             | queima / extingue              |
| converts / sets                  | converte / define              |
| halves / inverts                 | reduz pela metade / inverte    |
| deals / takes (dano)             | causa / sofre                  |
| inflicts / receives (tribulação) | inflige / recebe               |
| enters / exits                   | entra em / sai de              |
| enables / disables / unlocks     | ativa / desativa / desbloqueia |
| adds / replaces                  | adiciona / substitui           |
| clogs                            | obstrui                        |
| augments / ignores               | aprimora / ignora              |
| awakens / initiates              | desperta / inicia              |
| suppresses / deletes             | suprime / apaga                |
| detonates / expunges / enacts    | detona / expurga / manifesta   |
| consecrates / defiles            | consagra / profana             |
| tarnishes / absolves / taints    | macula / absolve / corrompe    |

Se aparecer um verbo de efeito que não está na tabela, escolha uma tradução que ainda não esteja em uso e acrescente-a aqui.

## 4. Entidades

| Inglês               | Português             |
| -------------------- | --------------------- |
| on self              | em si                 |
| the user's           | do usuário            |
| the entity's         | da entidade           |
| the target's         | do alvo               |
| the opponent's       | do oponente           |
| the master's         | do mestre             |
| the battlefield's    | do campo de batalha   |
| on the battlefield   | no campo de batalha   |
| on / to all entities | em todas as entidades |
| player               | jogador               |

- Mantenha a mesma entidade do inglês. Não troque "usuário" por "entidade", nem "alvo" por "oponente".
- "Its" e "their" viram "seu" ou "sua" só quando não houver dúvida sobre o dono. Se houver, repita a entidade.
    - Ruim: "Se a MANA do usuário for maior que a do alvo, repõe sua MANA."
    - Bom: "Se a MANA do usuário for maior que a do alvo, repõe a MANA do alvo."

## 5. Construções fixas

| Inglês                                 | Português                              |
| -------------------------------------- | -------------------------------------- |
| Gains X equal to Y.                    | Ganha X igual a Y.                     |
| Raises X by 10%.                       | Aumenta X em 10%.                      |
| Replenishes X by Y.                    | Repõe X no valor de Y.                 |
| Restores RESOURCES on self equal to X. | Restaura RECURSOS em si no valor de X. |
| Raises X equal to Y. / Raises X by Y.  | Aumenta X pelo Y. / Aumenta X pela Y.  |
| Sets X to 0.                           | Define X como 0.                       |
| Converts X into Y.                     | Converte X em Y.                       |
| Replaces X with Y.                     | Substitui X por Y.                     |
| for every 5% X on self                 | para cada 5% de X em si                |
| for every 10% excess                   | para cada 10% de excesso               |
| When using X,                          | Ao usar X,                             |
| After using X,                         | Depois de usar X,                      |
| When taking X,                         | Ao sofrer X,                           |
| Upon exiting this state,               | Ao sair deste estado,                  |
| Gained from X. (runas)                 | Obtida ao usar X.                      |
| Upon acquisition: / Upon detonation:   | Ao ser adquirida: / Ao ser detonada:   |
| While on X,                            | Enquanto em X,                         |
| At TURN START,                         | No COMEÇO DO TURNO,                    |
| During ACTION PHASE,                   | Durante a FASE ATIVA,                  |
| X. Then, Y.                            | X. Em seguida, Y.                      |
| X, then Y.                             | X, então Y.                            |
| becomes X                              | torna-se X                             |
| instead / instead of                   | em vez disso / em vez de               |
| Capped at 100%.                        | Limitado a 100%.                       |
| Capped by MAX HEALTH.                  | Limitado pela VIDA MÁXIMA.             |
| the amount lost                        | a quantia perdida                      |
| in proportion to their current values  | na proporção dos seus valores atuais   |
| the missing X percentage               | a porcentagem de X {faltante}          |
| Starts at / Defaults to 0%.            | Começa em 0%. / O padrão é 0%.         |
| Cannot be used                         | Não pode ser usada                     |
| This is a FREE ACTION.                 | Esta é uma AÇÃO LIVRE.                 |

- "Then" entre dois efeitos da mesma frase é ", então", porque "depois" pode parecer que o segundo efeito acontece mais tarde e se confunde com "Depois de usar X,". Casos em que não se usa "então":
    - No começo da frase, "Then," é "Em seguida,": "Em seguida, sai de EMISSÁRIO UNGIDO."
    - Nas estratégias dos inimigos, em que o segundo passo vem mais tarde na PARTIDA, use "depois": "Usa SACRIFÍCIO para aumentar sua DEFESA, depois AEGIS para bloquear dano".
    - Na ordem entre dois nomes, e não entre dois efeitos, use "depois": "para esgotar sua PRECOGNIÇÃO, depois sua MANA".
- Depois de "então", o pronome vem antes do verbo: "então se torna CRESCENTE", e não "então torna-se CRESCENTE".
- Una preposição e artigo normalmente: "igual à FORÇA do usuário", "igual ao dobro da DEFESA do usuário".
- Quando o nome é plural, use "no valor de" em vez de "igual a": "Ganha ESTRELAS CINZA no valor da quantia total de RECURSOS consumidos."
- Quando o valor é uma contagem de ESTRELAS, escreva "igual à quantia de": "Ganha DOMO FRATURADO igual à quantia de ESTRELAS AZUIS normais convertidas."
- Não deixe "causado" ou "sofrido" logo antes de "pelo" ou "pela", porque parece indicar quem causou o dano: "amplia o dano causado em valor igual ao DÍNAMO gasto", e não "pelo DÍNAMO gasto".
- Quando o sujeito é a própria entrada, concorde com a categoria dela, e não com o nome: ação e fase no feminino, estado e recurso no masculino.
    - Bom: "Não pode ser usada com 0 de DEFESA." (AEGIS, uma ação)
    - Bom: "Não pode ser queimado." (CHAMA SOMBRIA, um recurso)
- "Rank" é "grau": "Aumenta o grau de ACREÇÃO em I." Com vários nomes, escreva "os graus de" uma vez só.

## 6. Marcadores e números

- Mantenha os marcadores ⌊ ⌋ e ⌈ ⌉ na mesma quantidade e no mesmo tipo do inglês, em volta das palavras que correspondem às marcadas. Os nomes ficam fora deles. Em "reduz pela metade", marque só "metade".
    - Inglês: "⌊Halves⌋ the user's {total} HEALTH."
    - Português: "Reduz pela ⌊metade⌋ a VIDA {total} do usuário."
- As palavras entre chaves nas descrições precisam estar na lista `terms` de uma entrada, que tem todas as formas usadas: {obstrui}, {obstruam}, {aprimorada}, {aprimoradas}. Se a frase pedir outra forma, acrescente-a à lista. Marque as mesmas palavras que o inglês marca.
- {faltante}, {atual}, {total}, {base} e {final} vêm depois do nome a que se referem.
    - Bom: "Repõe MANA {faltante}.", "Amplia o dano {final} causado."
- Nos textos de `interface`, as chaves marcam valores preenchidos pelo jogo, como `{player}`. Não traduza o que está dentro delas. A posição na frase pode mudar.
- Escreva frações e múltiplos por extenso: "metade", "um décimo", "o dobro".
- Use vírgula decimal: "2,5%".
- Mantenha os algarismos romanos dos graus: I, III. O grau zero é "0".

## 7. Interface

- Botões e comandos ficam no infinitivo: "Fechar", "Exportar partida".
- Use o `title` traduzido quando o texto citar o nome de uma entrada.
- STR e DEF não mudam. P1 e P2 viram J1 e J2, e "Player One" e "Player Two" viram "Jogador Um" e "Jogador Dois".
- Os coros aparecem sem artigo: "Primeiro", "Segundo". A exceção é "O Caído".
- Não traduza nomes de teclas (Esc, Shift, Space) nem os códigos de preparação.
- O português costuma ser mais longo. Confira na tela se o texto cabe em botões, etiquetas e painéis; se não couber, encurte a frase sem mudar os termos.
- Nos campos `interaction`, os cliques ficam no infinitivo: "Clicar em um cristal o ativa." "Hovering over it shows a SIMULATION of the outcome" é "Passar o mouse sobre ele mostra uma SIMULAÇÃO do resultado". A frase das teclas começa com "No teclado,": "On the keyboard, G opens it" é "No teclado, G o abre".

## 8. Termos aprovados

### Jogo

| Inglês           | Português        |
| ---------------- | ---------------- |
| SIMPLE GAME      | SIMPLE GAME      |
| SETUP            | PREPARAÇÃO       |
| CONTROLLER       | CONTROLADOR      |
| HUMAN            | HUMANO           |
| PROGRESSION MODE | MODO PROGRESSÃO  |
| TURN TIMER       | CRONÔMETRO       |
| TIMEOUT          | TIMEOUT          |
| FULL TIMEOUT     | TIMEOUT COMPLETO |
| CHRONOMANCER     | CRONOMANTE       |
| TIME IMMEMORIAL  | TEMPO IMEMORIAL  |
| DEATHMATCH       | MORTE SÚBITA     |

### Ferramentas

| Inglês     | Português            |
| ---------- | -------------------- |
| TOOLTIPS   | DESCRIÇÕES           |
| GLOSSARY   | GLOSSÁRIO            |
| SIMULATION | SIMULAÇÃO            |
| TIMELINE   | LINHA DO TEMPO       |
| PLANNER    | PLANEJADOR           |
| HISTORY    | HISTÓRICO            |
| STATISTICS | ESTATÍSTICAS         |
| MATCH FILE | ARQUIVO DE PARTIDA   |
| SETUP CODE | CÓDIGO DE PREPARAÇÃO |
| SETTINGS   | CONFIGURAÇÕES        |
| SHORTCUTS  | ATALHOS              |

### Turnos

| Inglês              | Português             |
| ------------------- | --------------------- |
| MATCH               | PARTIDA               |
| GAME OVER           | FIM DE JOGO           |
| BATTLE PHASES       | FASES DE BATALHA      |
| ROUND               | RODADA                |
| ROUND START         | COMEÇO DA RODADA      |
| ROUND END           | FINAL DA RODADA       |
| TURN                | TURNO                 |
| TURN START          | COMEÇO DO TURNO       |
| ACTION PHASE        | FASE ATIVA            |
| TURN END            | FINAL DO TURNO        |
| COMBAT INTERACTIONS | INTERAÇÕES DE COMBATE |
| EXTRA TURN          | TURNO EXTRA           |

### Ações

| Inglês                 | Português             |
| ---------------------- | --------------------- |
| ACTIONS                | AÇÕES                 |
| OFFENSIVE ACTIONS      | AÇÕES OFENSIVAS       |
| DEFENSIVE ACTIONS      | AÇÕES DEFENSIVAS      |
| TRANSFORMATIVE ACTIONS | AÇÕES TRANSFORMATIVAS |
| FREE ACTION            | AÇÃO LIVRE            |

### Recursos

| Inglês               | Português               |
| -------------------- | ----------------------- |
| RESOURCES            | RECURSOS                |
| LIMITED RESOURCES    | RECURSOS LIMITADOS      |
| HEALTH               | VIDA                    |
| MAX HEALTH           | VIDA MÁXIMA             |
| MANA                 | MANA                    |
| MAX MANA             | MANA MÁXIMA             |
| OVERFLOW RESOURCES   | RECURSOS TRANSBORDANTES |
| MANA OVERFLOW        | MANA TRANSBORDANTE      |
| FREE RESOURCES       | RECURSOS LIVRES         |
| FIXED RESOURCES      | RECURSOS FIXOS          |
| MITIGATION RESOURCES | RECURSOS DE MITIGAÇÃO   |
| RANKED RESOURCES     | RECURSOS GRADUADOS      |
| JOINT RESOURCES      | RECURSOS CONJUNTOS      |

### Combate

| Inglês             | Português             |
| ------------------ | --------------------- |
| BATTLEFIELD        | CAMPO DE BATALHA      |
| ATTRIBUTES         | ATRIBUTOS             |
| BASE ATTRIBUTES    | ATRIBUTOS BASE        |
| STRENGTH           | FORÇA                 |
| DEFENSE            | DEFESA                |
| SPECIAL ATTRIBUTES | ATRIBUTOS ESPECIAIS   |
| DAMAGE TYPES       | TIPOS DE DANO         |
| PHYSICAL DAMAGE    | DANO FÍSICO           |
| PIERCING DAMAGE    | DANO PERFURANTE       |
| TRUE DAMAGE        | DANO VERDADEIRO       |
| DAMAGE MODIFIERS   | MODIFICADORES DE DANO |
| WEAKNESS           | FRAQUEZA              |
| DAMAGE REDUCTION   | REDUÇÃO DE DANO       |
| FRAGILITY          | FRAGILIDADE           |
| DAMAGE BONUS       | BÔNUS DE DANO         |
| STATES             | ESTADOS               |
| CONDITION          | CONDIÇÃO              |

### Termos

| Inglês       | Português              |
| ------------ | ---------------------- |
| CATEGORY     | CATEGORIA              |
| MECHANIC     | MECÂNICA               |
| ENTITY       | ENTIDADE               |
| CAP          | LIMITE                 |
| FILL         | PREENCHIMENTO          |
| MISSING      | FALTANTE               |
| CURRENT      | ATUAL                  |
| TOTAL        | TOTAL                  |
| BASE         | BASE                   |
| FINAL        | FINAL                  |
| SUPPRESSION  | SUPRESSÃO              |
| CLOGGED      | OBSTRUÍDO              |
| AUGMENTED    | APRIMORADO             |
| ROUNDED DOWN | ARREDONDADO PARA BAIXO |
| ROUNDED UP   | ARREDONDADO PARA CIMA  |
| FOR EVERY    | PARA CADA              |

### Bruxo

| Inglês         | Português       |
| -------------- | --------------- |
| WARLOCK        | BRUXO           |
| ATTACK         | ATAQUE          |
| GUARD          | GUARDA          |
| GUARDING       | EM GUARDA       |
| HEAL           | CURA            |
| SPECIAL ATTACK | ATAQUE ESPECIAL |

### Cavaleiro de Sangue

| Inglês          | Português            |
| --------------- | -------------------- |
| BLOODKNIGHT     | CAVALEIRO DE SANGUE  |
| TUTORIAL        | TUTORIAL             |
| SACRIFICE       | SACRIFÍCIO           |
| CEREMONIAL      | CERIMONIAL           |
| BLOOD SACRIFICE | SACRIFÍCIO DE SANGUE |

### Paladino

| Inglês       | Português       |
| ------------ | --------------- |
| PALADIN      | PALADINO        |
| AEGIS        | AEGIS           |
| RADIANT      | RADIANTE        |
| HALO         | HALO            |
| RADIANCE     | RADIÂNCIA       |
| DIVINE SPARK | CENTELHA DIVINA |

### Feiticeiro das Sombras

| Inglês                  | Português                   |
| ----------------------- | --------------------------- |
| SHADOW SORCERER         | FEITICEIRO DAS SOMBRAS      |
| SHADOW PACT             | PACTO DAS SOMBRAS           |
| UMBRAL CORE             | NÚCLEO UMBRAL               |
| BLEAK DISAPPOINTMENT    | DECEPÇÃO AMARGA             |
| SHADOWFLAME             | CHAMA SOMBRIA               |
| LINGERING EMBER         | BRASA REMANESCENTE          |
| UNRELENTING SHADOWS     | SOMBRAS IMPLACÁVEIS         |
| MAX UNRELENTING SHADOWS | SOMBRAS IMPLACÁVEIS MÁXIMAS |
| BLACK MAYHEM            | CAOS NEGRO                  |
| CINDERS                 | RESCALDO                    |
| SHADOW MANTLE           | MANTO DAS SOMBRAS           |
| DARK EMBRACE            | ABRAÇO SOMBRIO              |
| RITUAL OF ASH           | RITUAL DAS CINZAS           |
| DARK PROMISE            | PROMESSA SOMBRIA            |
| DIMMING DARKNESS        | PENUMBRA                    |

### Ciborgue

| Inglês             | Português          |
| ------------------ | ------------------ |
| CYBORG             | CIBORGUE           |
| DEPLOY             | ARMAMENTO          |
| ARMORED DEPLOYMENT | ARMAMENTO BLINDADO |
| WEAPONS DEPLOYED   | ARMAS A POSTOS     |
| LASER              | LASER              |
| ENERGY LEVEL       | NÍVEL DE ENERGIA   |
| DYNAMO             | DÍNAMO             |
| CHARGE BARRIER     | BARREIRA DE CARGA  |
| OVERHEAT           | CALOR              |
| THERMAL OVERLOAD   | SOBRECARGA TÉRMICA |
| MELTDOWN           | COLAPSO            |

### Maestro

| Inglês               | Português       |
| -------------------- | --------------- |
| MAESTRO              | MAESTRO         |
| ATTUNE               | AFINAÇÃO        |
| RESONANT             | RESSONANTE      |
| SONORITY             | SONORIDADE      |
| DA CAPO              | DA CAPO         |
| THE SOUND OF SILENCE | SOM DO SILÊNCIO |
| HARMONY              | HARMONIA        |
| BABEL                | BABEL           |
| DISSONANCE           | DISSONÂNCIA     |

### Áugure

| Inglês           | Português            |
| ---------------- | -------------------- |
| AUGUR            | ÁUGURE               |
| CARVE            | ENTALHE              |
| VISIONARY        | VISIONÁRIO           |
| RUNIC ARRAY      | ARRANJO RÚNICO       |
| RUNES            | RUNAS                |
| RUNE OF URD      | RUNA DE URD          |
| RECOLLECTION     | RECORDAÇÃO           |
| PRECOGNITION     | PRECOGNIÇÃO          |
| ESSENCE OF YORE  | ESSÊNCIA DE OUTRORA  |
| RUNE OF VERDANDI | RUNA DE VERDANDI     |
| CONJECTURE       | CONJECTURA           |
| INTUITION        | INTUIÇÃO             |
| RUNE OF SKULD    | RUNA DE SKULD        |
| PREMONITION      | PREMONIÇÃO           |
| BAD OMEN         | MAU PRESSÁGIO        |
| PROPHECY OF DOOM | PROFECIA DA PERDIÇÃO |
| CURSE            | AZARAÇÃO             |

### Viajante

| Inglês                | Português               |
| --------------------- | ----------------------- |
| VOYAGER               | VIAJANTE                |
| CHART                 | NAVEGAÇÃO               |
| STARGAZER             | OBSERVADOR DAS ESTRELAS |
| STARS                 | ESTRELAS                |
| STARFALL              | CHUVA ESTELAR           |
| RED STARFALL          | CHUVA ESTELAR VERMELHA  |
| ORANGE STARFALL       | CHUVA ESTELAR LARANJA   |
| YELLOW STARFALL       | CHUVA ESTELAR AMARELA   |
| GREEN STARFALL        | CHUVA ESTELAR VERDE     |
| BLUE STARFALL         | CHUVA ESTELAR AZUL      |
| INDIGO STARFALL       | CHUVA ESTELAR ÍNDIGO    |
| VIOLET STARFALL       | CHUVA ESTELAR VIOLETA   |
| WHITE STARS           | ESTRELAS BRANCAS        |
| RED STARS             | ESTRELAS VERMELHAS      |
| ORANGE STARS          | ESTRELAS LARANJA        |
| GRAY STARS            | ESTRELAS CINZA          |
| YELLOW STARS          | ESTRELAS AMARELAS       |
| GRAVITATION           | GRAVITAÇÃO              |
| EVENT HORIZON         | HORIZONTE DE EVENTOS    |
| SINGULARITY           | SINGULARIDADE           |
| ACCRETION             | ACREÇÃO                 |
| CONSTELLATION         | CONSTELAÇÃO             |
| AZURE CONSTELLATION   | CONSTELAÇÃO CERÚLEA     |
| CRIMSON CONSTELLATION | CONSTELAÇÃO CARMESIM    |
| GREEN STARS           | ESTRELAS VERDES         |
| BLUE STARS            | ESTRELAS AZUIS          |
| FRACTURED DOME        | DOMO FRATURADO          |
| FAULTY FIRMAMENT      | FIRMAMENTO FISSURADO    |
| IRRADIATION           | RADIAÇÃO                |
| INDIGO STARS          | ESTRELAS ÍNDIGO         |
| STARDUST              | POEIRA ESTELAR          |
| VIOLET STARS          | ESTRELAS VIOLETA        |

### Lunático

| Inglês             | Português           |
| ------------------ | ------------------- |
| LUNATIC            | LUNÁTICO            |
| REFRACT            | REFRAÇÃO            |
| SELENIAN           | SELENITA            |
| MIRROR             | REFLEXÃO            |
| MOONLIGHT          | LUAR                |
| MIRRORED MOON      | LUA ESPELHADA       |
| HIDDEN             | OCULTA              |
| WAXING             | CRESCENTE           |
| WANING             | MINGUANTE           |
| BLOODSTAINED       | ENSANGUENTADA       |
| CORONAL            | CORONAL             |
| MOON PHASE         | FASE DA LUA         |
| ELEMENTAL CRYSTALS | CRISTAIS ELEMENTAIS |
| DULLED             | OPACO               |
| FROST              | GEADA               |
| PERMAFROST         | PERMAFROST          |
| FRIGID BLOOD       | SANGUE GÉLIDO       |
| THIN ICE           | GELO FINO           |
| LUNAR SHROUD       | VÉU LUNAR           |
| PRISMATIC          | PRISMÁTICO          |
| REFRACTED DIVINITY | DIVINDADE REFRATADA |
| MOONSHINE          | BRILHO LUNAR        |
| LUNACY             | LOUCURA             |
| NATURE             | NATUREZA            |
| SILVER BLOOD       | SANGUE PRATEADO     |
| MOONLIT TEARS      | LÁGRIMAS ENLUARADAS |
| LUNAR GROWTH       | FLORAÇÃO LUNAR      |
| MOON DEW           | ORVALHO LUNAR       |
| SCORCH             | ARDOR               |
| LUNAR STRIKE       | GOLPE LUNAR         |
| OCEAN              | OCEANO              |
| LUNAR TIDE         | MARÉ LUNAR          |
| WITHER             | DEFINHAMENTO        |
| LUNAR SHED         | SANGRIA LUNAR       |
| GIBBOUS            | GIBOSA              |
| MYCELIUM           | MICÉLIO             |
| ASH                | CINZAS              |
| FUNERARY URN       | URNA FUNERÁRIA      |
| LUNAR SMITE        | IMPACTO LUNAR       |
| ALBEDO             | ALBEDO              |
| SHATTER            | RUPTURA             |
| SHATTERED          | ESTILHAÇADO         |
| CHALK              | GIZ                 |
| LUNIC DAMAGE       | DANO LÚNICO         |

### Serafim

| Inglês                      | Português              |
| --------------------------- | ---------------------- |
| SERAPH                      | SERAFIM                |
| ASCEND                      | ASCENSÃO               |
| FLAME OF DIVINITY           | CHAMA DA DIVINDADE     |
| BOUNDARY OF SELF            | LIMIAR DO EU           |
| TRANSCEND                   | TRANSCENDÊNCIA         |
| ATTAIN                      | APOTEOSE               |
| REVELATION                  | REVELAÇÃO              |
| FORTITUDE                   | FORTALEZA              |
| PROVIDENCE                  | PROVIDÊNCIA            |
| DEFILEMENT                  | PROFANAÇÃO             |
| ENLIGHTENMENT               | ILUMINAÇÃO             |
| MAX ENLIGHTENMENT           | ILUMINAÇÃO MÁXIMA      |
| INSIGHT                     | CLAREZA                |
| TARNISHED SIN               | PECADO MACULADO        |
| EMPYREAN VIRTUE             | VIRTUDE EMPÍREA        |
| TAINTED SOUL                | ALMA CORROMPIDA        |
| ABANDONED BY GRACE          | ABANDONADO PELA GRAÇA  |
| ANOINTMENT                  | UNÇÃO                  |
| ANOINTED PROXY              | EMISSÁRIO UNGIDO       |
| PROSECUTION                 | ACUSAÇÃO               |
| JUDGEMENT                   | JULGAMENTO             |
| ASCENDANCE OF SPIRIT        | ELEVAÇÃO DO ESPÍRITO   |
| SEVERED WINGS               | ASAS CORTADAS          |
| TRIBULATION TYPES           | TIPOS DE TRIBULAÇÃO    |
| PHYSICAL TRIBULATION        | TRIBULAÇÃO FÍSICA      |
| MENTAL TRIBULATION          | TRIBULAÇÃO MENTAL      |
| SPIRITUAL TRIBULATION       | TRIBULAÇÃO ESPIRITUAL  |
| CELESTIAL TRIBULATION       | TRIBULAÇÃO CELESTIAL   |
| SPIRITUAL ORDINANCES        | PRECEITOS ESPIRITUAIS  |
| MALEDICTION                 | MALDIÇÃO               |
| BENEDICTION                 | BENDIÇÃO               |
| GRACE                       | GRAÇA                  |
| DISGRACE                    | DESGRAÇA               |
| HEAVENLY CHOIRS             | COROS CELESTES         |
| CHASTEN                     | CASTIGO                |
| PENITENCE                   | PENITÊNCIA             |
| SUPPLICATE                  | SÚPLICA                |
| IMMACULATE                  | IMACULADO              |
| DISCERN                     | DISCERNIMENTO          |
| INSPIRATION                 | INSPIRAÇÃO             |
| ATONE                       | EXPIAÇÃO               |
| BURDEN OF STIGMA            | FARDO DO ESTIGMA       |
| EDICTS                      | ÉDITOS                 |
| HEAVENLY CHOIR: THE FIRST   | CORO CELESTE: PRIMEIRO |
| EDICT OF ANGELS             | ÉDITO DOS ANJOS        |
| HEAVENLY CHOIR: THE SECOND  | CORO CELESTE: SEGUNDO  |
| EDICT OF ARCHANGELS         | ÉDITO DOS ARCANJOS     |
| MARTYR                      | MARTÍRIO               |
| HEAVENLY CHOIR: THE THIRD   | CORO CELESTE: TERCEIRO |
| EDICT OF PRINCIPALITIES     | ÉDITO DOS PRINCIPADOS  |
| SANCTUARY                   | SANTUÁRIO              |
| SACRILEGE                   | SACRILÉGIO             |
| HEAVENLY CHOIR: THE FOURTH  | CORO CELESTE: QUARTO   |
| EDICT OF POWERS             | ÉDITO DAS POTESTADES   |
| SACRED FLAMES               | CHAMAS SAGRADAS        |
| HEAVENLY CHOIR: THE FIFTH   | CORO CELESTE: QUINTO   |
| EDICT OF VIRTUES            | ÉDITO DAS VIRTUDES     |
| HEAVENLY CHOIR: THE SIXTH   | CORO CELESTE: SEXTO    |
| EDICT OF DOMINIONS          | ÉDITO DAS DOMINAÇÕES   |
| HALLOWED ECHOES             | ECOS SACROS            |
| HEAVENLY CHOIR: THE SEVENTH | CORO CELESTE: SÉTIMO   |
| EDICT OF THRONES            | ÉDITO DOS TRONOS       |
| CODEX OF BLASPHEMY          | CÓDICE DA BLASFÊMIA    |
| BLASPHEMIES                 | BLASFÊMIAS             |
| BLASPHEMY OF YESTERDAY      | BLASFÊMIA DE ONTEM     |
| BLASPHEMY OF TODAY          | BLASFÊMIA DE HOJE      |
| BLASPHEMY OF TOMORROW       | BLASFÊMIA DE AMANHÃ    |
| HEAVENLY CHOIR: THE EIGHTH  | CORO CELESTE: OITAVO   |
| EDICT OF CHERUBIM           | ÉDITO DOS QUERUBINS    |
| MOTES OF RUIN               | FRAGMENTOS DA RUÍNA    |
| MOTES OF CREATION           | FRAGMENTOS DA CRIAÇÃO  |
| CELESTIAL STARS             | ESTRELAS CELESTIAIS    |
| STARS OF APOCALYPSE         | ESTRELAS DO APOCALIPSE |
| STARS OF GENESIS            | ESTRELAS DO GÊNESIS    |
| HEAVENLY CHOIR: THE NINTH   | CORO CELESTE: NONO     |
| EYE OF HEAVENS              | OLHO DOS CÉUS          |
| RECKONING                   | JUÍZO                  |
| CLOSED                      | FECHADO                |
| OPEN                        | ABERTO                 |
| EDICT OF SERAPHIM           | ÉDITO DOS SERAFINS     |
