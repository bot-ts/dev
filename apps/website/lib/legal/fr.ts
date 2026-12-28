import { emailProvider, mediator, publisher } from "@/lib/legal/company"
import type { LegalDocument, LegalId } from "@/lib/legal/types"
import { links, siteUrl } from "@/lib/site"

const contact = [
  publisher.email &&
    `- E-mail : [${publisher.email}](mailto:${publisher.email})`,
  publisher.phone && `- Téléphone : ${publisher.phone}`,
  publisher.address && `- Courrier : ${publisher.name}, ${publisher.address}`,
  `- Serveur Discord d’entraide : [rejoindre le serveur](${links.discord})`,
]
  .filter(Boolean)
  .join("\n")

const identity = [
  `- ${publisher.name}, entrepreneur individuel (EI), sous le régime de la micro-entreprise`,
  `- Nom d’usage sur le site : ${publisher.tradeName}`,
  publisher.address && `- Adresse : ${publisher.address}`,
  `- SIREN : ${publisher.siren}`,
  `- SIRET : ${publisher.siret}`,
  "- TVA non applicable, article 293 B du Code général des impôts",
]
  .filter(Boolean)
  .join("\n")

const mediation = mediator
  ? `Après une réclamation écrite restée sans solution, vous pouvez saisir gratuitement le médiateur de la consommation dont nous relevons, dans l’année qui suit votre réclamation :

- ${mediator.name}
- ${mediator.address}
- [${mediator.url}](${mediator.url})

`
  : ""

const withdrawalContact = [publisher.name, publisher.address, publisher.email]
  .filter(Boolean)
  .join(", ")

export const fr: Record<LegalId, LegalDocument> = {
  notice: {
    slug: "mentions-legales",
    label: "Mentions légales",
    title: "Mentions légales",
    description: "Qui édite et qui héberge le site bot.ts.",
    body: `
## Éditeur du site

${identity}

Directeur de la publication : ${publisher.name}.

## Contact

${contact}

## Hébergeur

Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.

- Site : [vercel.com](https://vercel.com)
- Contact : [vercel.com/help](https://vercel.com/help), [privacy@vercel.com](mailto:privacy@vercel.com)

## Propriété intellectuelle

Le framework bot.ts, sa ligne de commande et le code de ce site sont publiés sur [GitHub](${links.github}), sous les licences indiquées dans le dépôt. Le nom bot.ts, son logo et les textes du site restent la propriété de l’éditeur.

Discord est une marque de Discord Inc. bot.ts est un projet indépendant, qui n’est ni affilié à Discord ni approuvé par lui.

## Signaler un contenu

Pour signaler un contenu illicite, écrivez-nous avec l’un des moyens ci-dessus, en indiquant l’adresse de la page, le contenu visé et la raison du signalement.
`,
  },

  terms: {
    slug: "cgv",
    label: "Conditions de vente",
    title: "Conditions générales de vente et d’utilisation",
    description:
      "Les règles de la création de bots sur bot.ts : prix, paiement, rétractation, garanties.",
    body: `
Ces conditions s’appliquent à tout compte ouvert et à toute commande passée sur [bot-ts.ghom.fr](${siteUrl}). Vous les acceptez en créant un compte ou en passant commande. Le framework bot.ts, gratuit et open source, suit sa propre licence.

## 1. Vendeur

${identity}

${contact}

## 2. Le service

Vous décrivez un bot Discord, et une intelligence artificielle écrit son code source à partir du framework bot.ts. Vous pouvez ensuite demander des modifications. Vous recevez les fichiers du projet, à télécharger ou à envoyer dans un dépôt GitHub.

- La fourniture commence dès la confirmation du paiement. Une génération dure en général quelques minutes.
- Pour utiliser le projet, il faut un compte Discord, et un ordinateur ou un serveur avec Node.js, Bun ou Deno.
- L’hébergement du bot n’est pas inclus. Votre hébergeur peut vous le facturer.
- Aucun niveau minimal de qualité de service ni de disponibilité du site n’est garanti.

Le code est produit par une intelligence artificielle : il peut contenir des erreurs. Relisez-le et testez-le avant de le mettre en ligne, surtout s’il modère un serveur ou garde des données. Cela ne réduit pas vos garanties légales, décrites à l’article 8.

## 3. Compte

La connexion se fait avec Discord ou GitHub. Vous devez avoir 18 ans, ou l’accord de votre représentant légal, pour passer commande. Vous êtes responsable de l’accès à votre compte Discord ou GitHub.

## 4. Prix

| Offre | Prix |
| --- | --- |
| Création d’un bot | 1 € |
| Modification d’un bot | 1 € |
| Abonnement Pro | 5 € par mois |

L’abonnement Pro inclut, par mois, 10 créations de bots et 10 modifications par bot. Au-delà, chaque action coûte 1 €. Ce qui n’est pas utilisé n’est pas reporté au mois suivant. Une génération qui échoue n’est pas décomptée, dans la limite de 10 échecs par mois : chaque échec suivant est décompté des créations et des modifications incluses.

Les prix sont en euros et sont les prix à payer. TVA non applicable, article 293 B du Code général des impôts. Le prix appliqué est celui affiché au moment de la commande.

## 5. Commande et paiement

1. Vous écrivez votre demande et vous lancez la création ou la modification.
2. Si elle n’est pas incluse dans votre abonnement, le prix s’affiche. Vous demandez le démarrage immédiat, puis la page de paiement de Stripe s’ouvre. Vous pouvez encore revenir en arrière.
3. La commande est passée quand vous validez le paiement.

Le paiement est traité par Stripe : nous ne voyons ni ne gardons votre numéro de carte. L’historique de vos paiements est sur la page [Facturation](${siteUrl}/app/billing).

Une génération payée qui échoue peut être relancée jusqu’à 3 fois sans payer de nouveau. Si elle échoue encore, contactez-nous pour être remboursé. Une commande remboursée ne peut plus être relancée.

## 6. Durée et résiliation de l’abonnement Pro

L’abonnement dure un mois et se renouvelle chaque mois jusqu’à sa résiliation. Il n’y a ni durée minimale ni frais de résiliation.

Vous pouvez le résilier à tout moment en ligne : page [Facturation](${siteUrl}/app/billing), puis **Gérer les paiements**. Il reste actif jusqu’à la fin du mois déjà payé.

Un changement de prix vous est annoncé au moins un mois avant de s’appliquer. Vous pouvez résilier avant cette date.

## 7. Droit de rétractation

Un consommateur dispose en principe de **14 jours** pour se rétracter d’un achat en ligne, sans donner de raison. Voici comment ce droit s’applique ici.

### Création et modification d’un bot

Le code est écrit et livré dès le paiement. Avant de payer, vous demandez que la génération commence tout de suite et vous acceptez de perdre votre droit de rétractation, en cochant une case. **La commande n’est donc pas remboursée si vous changez d’avis.** Nous vous confirmons cet accord par écrit.

Cela ne change rien si la génération échoue (article 5), ni à vos garanties légales (article 8).

### Abonnement Pro

Vous pouvez vous rétracter pendant 14 jours après la souscription. Un renouvellement mensuel n’est pas une nouvelle commande : il ne rouvre pas ce délai.

Avant de payer, vous demandez que l’abonnement commence tout de suite. Si vous vous rétractez, **ce que vous avez déjà utilisé est déduit du remboursement**. Chaque création ou modification lancée avec l’abonnement avant votre rétractation est une prestation distincte, entièrement exécutée dès sa livraison. Elle reste due à son prix sans abonnement, 1 €, retenu sur le remboursement dans la limite du prix payé. Par exemple, après la création d’un bot, 4 € sont remboursés ; à partir de 5 actions, il ne reste rien à rembourser. Une génération qui a échoué ne compte pas. L’abonnement s’arrête aussitôt.

Le plus simple est de vous rétracter en ligne : page [Se rétracter](${siteUrl}/app/withdraw), puis **Renoncer au contrat ici**. Vous obtenez aussitôt un accusé de réception, à enregistrer, avec le contenu de votre déclaration, sa date et son heure.

Vous pouvez aussi nous envoyer une déclaration claire avant la fin des 14 jours, avec l’un des moyens de contact de l’article 1. Le modèle ci-dessous est à votre disposition, sans obligation. Nous confirmons la réception par écrit.

Le remboursement est fait au plus tard 14 jours après votre demande, avec le moyen de paiement utilisé à la commande et sans frais.

### Modèle de formulaire de rétractation

> (Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)
>
> À l’attention de ${withdrawalContact} :
>
> Je/nous (\\*) vous notifie/notifions (\\*) par la présente ma/notre (\\*) rétractation du contrat portant sur la vente du bien (\\*)/pour la prestation de services (\\*) ci-dessous :
>
> Commandé le (\\*)/reçu le (\\*) :
>
> Nom du (des) consommateur(s) :
>
> Adresse du (des) consommateur(s) :
>
> Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :
>
> Date :
>
> (\\*) Rayez la mention inutile.

## 8. Garanties légales

> Le consommateur dispose d’un délai de deux ans à compter de la fourniture du contenu numérique ou du service numérique pour obtenir la mise en œuvre de la garantie légale de conformité en cas d’apparition d’un défaut de conformité. Durant un délai d’un an à compter de la date de fourniture, le consommateur n’est tenu d’établir que l’existence du défaut de conformité et non la date d’apparition de celui-ci.
>
> La garantie légale de conformité emporte obligation de fournir toutes les mises à jour nécessaires au maintien de la conformité du contenu numérique ou du service numérique.
>
> La garantie légale de conformité donne au consommateur droit à la mise en conformité du contenu numérique ou du service numérique sans retard injustifié suivant sa demande, sans frais et sans inconvénient majeur pour lui.
>
> Le consommateur peut obtenir une réduction du prix en conservant le contenu numérique ou le service numérique ou il peut mettre fin au contrat en se faisant rembourser intégralement contre renoncement au contenu numérique ou au service numérique, si :
>
> 1° Le professionnel refuse de mettre le contenu numérique ou le service numérique en conformité ;
>
> 2° La mise en conformité du contenu numérique ou du service numérique est retardée de manière injustifiée ;
>
> 3° La mise en conformité du contenu numérique ou du service numérique ne peut intervenir sans frais imposés au consommateur ;
>
> 4° La mise en conformité du contenu numérique ou du service numérique occasionne un inconvénient majeur pour le consommateur ;
>
> 5° La non-conformité du contenu numérique ou du service numérique persiste en dépit de la tentative de mise en conformité du professionnel restée infructueuse.
>
> Le consommateur a également droit à une réduction du prix ou à la résolution du contrat lorsque le défaut de conformité est si grave qu’il justifie que la réduction du prix ou la résolution du contrat soit immédiate. Le consommateur n’est alors pas tenu de demander la mise en conformité du contenu numérique ou du service numérique au préalable.
>
> Dans les cas où le défaut de conformité est mineur, le consommateur n’a droit à l’annulation du contrat que si le contrat ne prévoit pas le paiement d’un prix.
>
> Toute période d’indisponibilité du contenu numérique ou du service numérique en vue de sa remise en conformité suspend la garantie qui restait à courir jusqu’à la fourniture du contenu numérique ou du service numérique de nouveau conforme.
>
> Les droits mentionnés ci-dessus résultent de l’application des articles L. 224-25-1 à L. 224-25-31 du code de la consommation.
>
> Le professionnel qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d’un montant maximal de 300 000 euros, qui peut être porté jusqu’à 10 % du chiffre d’affaires moyen annuel (article L. 242-18-1 du code de la consommation).
>
> Le consommateur bénéficie, en outre, de la garantie légale des vices cachés en application des articles 1641 à 1649 du code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le contenu numérique ou le service numérique est conservé ou à un remboursement intégral contre renonciation au contenu numérique ou au service numérique.

Pour l’abonnement Pro, l’accès aux créations et modifications incluses est garanti pendant toute la durée de l’abonnement. Pour faire jouer une garantie, contactez-nous avec l’un des moyens de l’article 1.

## 9. Droits sur le code

Vos descriptions restent à vous. Nous ne revendiquons aucun droit sur les fichiers écrits pour vous : vous pouvez les utiliser, les modifier, les publier et les vendre. Les parties issues du framework bot.ts et des bibliothèques open source gardent leur licence.

Un autre utilisateur qui fait une demande proche peut recevoir un code proche.

## 10. Usages interdits

Il est interdit d’utiliser le service pour :

- créer un bot qui enfreint la loi ou les [règles de Discord](https://discord.com/terms), par exemple pour le spam, l’hameçonnage, le vol de comptes ou le harcèlement ;
- attaquer ou surcharger le site, ou contourner ses limites et ses paiements ;
- envoyer des données personnelles ou des secrets, comme le jeton d’un bot, dans une description.

En cas de manquement grave, nous pouvons suspendre le compte, en vous expliquant pourquoi. Vous pouvez contester cette décision en nous répondant. Les commandes payées et non fournies sont remboursées.

## 11. Responsabilité

Vous êtes responsable de votre bot une fois en ligne : ses actions, les données qu’il traite et le respect des règles de Discord. Nous ne répondons pas des pannes de Discord, de GitHub, de votre hébergeur, ni des modifications que vous apportez au code.

Rien dans ces conditions ne limite les droits que la loi donne aux consommateurs.

## 12. Données personnelles

La [politique de confidentialité](${siteUrl}/fr/confidentialite) explique quelles données sont utilisées et quels sont vos droits.

## 13. Modification des conditions

La version applicable à une commande est celle en ligne le jour de la commande. Pour un abonnement en cours, tout changement important vous est annoncé au moins un mois à l’avance. Vous pouvez enregistrer ou imprimer cette page pour en garder une copie.

## 14. Réclamations et litiges

Contactez-nous d’abord : la plupart des problèmes se règlent ainsi.

${mediation}Ces conditions suivent le droit français. Si vous habitez un autre pays de l’Union européenne, vous gardez la protection des règles impératives de votre pays. À défaut d’accord, le litige relève des tribunaux désignés par la loi ; un consommateur peut saisir celui de son domicile.
`,
  },

  privacy: {
    slug: "confidentialite",
    label: "Confidentialité",
    title: "Politique de confidentialité",
    description:
      "Les données utilisées par bot.ts, pourquoi, combien de temps, et vos droits.",
    body: `
Nous ne vendons pas vos données et nous n’affichons pas de publicité. Nous comptons seulement les visites, sans vous identifier.

## Responsable du traitement

${publisher.name}, entrepreneur individuel, SIRET ${publisher.siret}.

${contact}

## Données utilisées

| Données | Pourquoi | Base légale |
| --- | --- | --- |
| Compte Discord ou GitHub : identifiant, nom, e-mail, image | Créer votre compte et vous connecter | Contrat |
| Jeton d’accès GitHub, chiffré | Envoyer un bot dans vos dépôts, si vous l’avez autorisé | Contrat |
| Autorisations de vos tableaux de bord locaux | Relier un tableau de bord à votre compte | Contrat |
| Descriptions, fichiers et historique de vos bots | Créer, modifier et afficher vos bots | Contrat |
| Paiements : montant, date, référence, identifiant client Stripe | Encaisser, gérer l’abonnement, tenir la comptabilité | Contrat, obligation légale |
| Accord donné avant le paiement : date, heure, langue | Prouver votre accord et vous le confirmer | Obligation légale |
| Rétractation : nom, e-mail, commande, date et heure | Vous rembourser et vous en donner la preuve | Obligation légale |
| Messages envoyés à l’assistant Bit | Écrire la réponse | Intérêt légitime : répondre aux visiteurs |
| Empreinte (hachage à clé) de l’adresse IP des utilisateurs de Bit | Limiter le nombre de questions par jour | Intérêt légitime : éviter les abus |
| Nombre de vues par page et par jour, et site d’où vous venez : totaux seulement | Savoir comment le site est utilisé | Intérêt légitime : améliorer le site |
| Journaux techniques : adresse IP, page, date, erreur | Faire fonctionner et protéger le site | Intérêt légitime : sécurité |

La connexion et la description sont nécessaires pour créer un bot. Sans elles, le service ne peut pas être fourni.

La connexion avec GitHub donne seulement accès à votre profil et à votre e-mail. L’accès à vos dépôts, privés compris, est demandé à part, quand vous envoyez un bot pour la première fois : GitHub l’exige pour créer un dépôt privé. Nous l’utilisons seulement pour créer le dépôt du bot et y envoyer ses fichiers, à votre demande. Vous pouvez retirer cet accès dans les [réglages de GitHub](https://github.com/settings/applications).

**N’écrivez pas de données personnelles ni de secrets** dans une description ou un message à Bit.

## Qui reçoit ces données

- **Vercel** (États-Unis) : hébergement du site, journaux techniques et passerelle vers les modèles d’IA.
- **Neon** : base de données.
- **Fournisseurs de modèles d’IA** : Wafer (États-Unis) en temps normal, ou un autre fournisseur choisi par la passerelle de Vercel s’il est indisponible. Ils reçoivent vos descriptions, les fichiers utiles à la demande et les messages à Bit, sans votre nom ni votre e-mail. Nous n’acceptons que des fournisseurs qui s’engagent à ne pas conserver ces textes et à ne pas entraîner de modèles avec.
- **Stripe** : paiements. Stripe reçoit votre nom, votre e-mail et vos données de paiement.
${emailProvider.fr}- **Discord et GitHub** : connexion, et envoi du code vers GitHub.

Les bots sont générés automatiquement. Aucune décision ayant un effet juridique sur vous n’est prise de cette façon.

## Transferts hors de l’Union européenne

Certains de ces prestataires, dont Vercel et Wafer, traitent des données aux États-Unis. Vercel adhère au cadre de protection des données UE-États-Unis (Data Privacy Framework) et prévoit les clauses contractuelles types de la Commission européenne. Contactez-nous pour en savoir plus sur ces garanties.

## Durée de conservation

- **Compte, bots, descriptions et jeton GitHub** : tant que votre compte existe. Quand vous supprimez un bot, ses fichiers et vos descriptions sont effacés ; il ne reste que la date et le type de chaque demande.
- **Connexion** : elle expire après 30 jours sans visite.
- **Pièces comptables** : 10 ans, comme la loi l’exige.
- **Rétractation** : tant que votre compte existe. Ensuite, il ne reste que la date du remboursement.
- **Compteur de Bit** : il est effacé dès les premières questions du jour suivant. Nous n’enregistrons pas les conversations.
- **Totaux des visites** : sans limite, car ils ne disent rien sur une personne.
- **Journaux techniques** : la durée appliquée par Vercel.

Vous pouvez supprimer votre compte vous-même, sur la page [Compte](${siteUrl}/app/account). L’effacement est immédiat. Nous gardons seulement le montant, la date et la référence de vos paiements, sans votre nom ; Stripe conserve les siens selon ses propres obligations.

## Cookies et stockage local

Le site utilise seulement ce qui est nécessaire à son fonctionnement ou à vos choix. C’est pourquoi il n’affiche pas de bandeau.

| Nom | Rôle | Durée |
| --- | --- | --- |
| \`authjs.*\` (cookies) | Connexion et sécurité | 30 jours au plus |
| \`locale\` (cookie) | Langue choisie | 1 an |
| Stockage local | Thème, avancement du guide de mise en ligne, accord donné à Bit | Jusqu’à ce que vous l’effaciez |
| Stockage de session | Description en cours, message d’accueil de Bit | Jusqu’à la fermeture de l’onglet |

Le compteur de visites ne dépose rien sur votre appareil. Il ajoute un au total de la page : votre adresse IP, votre navigateur et votre compte ne sont pas enregistrés avec.

La page de paiement est sur le site de Stripe, qui a ses propres cookies.

La vidéo de présentation est hébergée par YouTube (Google). Elle n’est chargée que si vous l’ouvrez : YouTube reçoit alors votre adresse IP et peut utiliser le stockage de votre navigateur.

## Vos droits

Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, leur portabilité, ou la limitation de leur traitement. Vous pouvez aussi vous opposer aux traitements fondés sur l’intérêt légitime, et donner des consignes sur vos données après votre décès.

Contactez-nous avec l’un des moyens ci-dessus. Nous répondons sous un mois. Si la réponse ne vous convient pas, vous pouvez adresser une réclamation à la [CNIL](https://www.cnil.fr/fr/plaintes).
`,
  },
}
