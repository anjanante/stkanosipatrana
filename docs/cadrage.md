# Sortie album — téléchargement par QR code

Cadrage fonctionnel (source de vérité). Le suivi (statut, tâches) reste dans Notion.

## En bref

Page statique (GitHub Pages, `album.stkanosipatrana.com`) ciblée par le QR code de l'affiche : compte à rebours jusqu'au **24/12/2026 à 18:00 (heure de Madagascar)**, puis téléchargement gratuit des MP3 de l'album, titre par titre ou ZIP complet. Fichiers servis par une release GitHub en brouillon publiée le jour J ; comptage des téléchargements (GitHub) et des scans (GoatCounter).

## Besoin

- Sortie de l'album le **24 décembre 2026 à 18:00 heure de Madagascar** (`2026-12-24T18:00:00+03:00` = 15:00 UTC).
- QR code sur une affiche publiée publiquement ; « Bientôt disponible » avant la date.
- **20 MP3 maximum** (15 à ce jour), téléchargeables **un à un ou tout l'album**.
- Public : **plusieurs milliers** de personnes.
- **Gratuit**, et **compter les téléchargements**.
- Nom de l'album provisoire : **« Ho avy ny Tompo »** (le vrai nom viendra plus tard → le nom ne doit apparaître qu'à un seul endroit de configuration).
- Dépôt dédié : `anjanante/stkanosipatrana` (compte GitHub perso).

## Architecture

```text
QR code ──► album.stkanosipatrana.com (GitHub Pages)
              ├─ avant le 24/12 18:00 : « Bientôt disponible » + compte à rebours
              └─ à partir de 18:00    : liste des titres + « Tout l'album (ZIP) »
                       │
                       ▼
              fichiers = release GitHub (brouillon → publiée le jour J)
```

- **Le QR pointe vers une page qu'on contrôle, jamais directement vers Drive** : une affiche imprimée ne se corrige pas ; la page permet de changer d'hébergeur ou de lien sans réimprimer.
- **Drive écarté comme source principale** : blocage « trop de téléchargements » sur les fichiers publics populaires, aperçu au lieu d'un téléchargement direct sur mobile, avertissement antivirus au-delà de ~100 Mo, pas de mise en ligne programmée. Gardé en **lien de secours** (lien fourni plus tard).
- **Release GitHub en brouillon** : invisible du public même sur dépôt public, publiée le jour J → les liens n'existent pas avant la date (un compte à rebours seul ne fait que masquer le lien). Fichiers jusqu'à 2 Go chacun, hors quota du site Pages.
- **Volume** : 15 MP3 à 320 kbps ≈ 140 Mo l'album ; 3 000 albums complets ≈ 420 Go. Risque : GitHub vise le logiciel et peut limiter un usage excessif → parade = basculer les liens vers **Cloudflare R2** (sortie gratuite) ou Drive depuis la page, sans toucher au QR.
- **Hébergeur de la page** : GitHub Pages (release brouillon + compteur + action programmée au même endroit). Repli : Cloudflare Pages (bande passante illimitée), simple changement DNS puisque le domaine est chez Cloudflare. Netlify écarté (site mis en pause si le quota gratuit est dépassé).
- **Dépôt public** : nécessaire pour GitHub Pages gratuit. Les MP3 ne sont **jamais commités**, ils ne vivent que dans la release.

## Comptage

- Téléchargements : compteur natif GitHub par fichier de release.
  `gh api repos/anjanante/stkanosipatrana/releases --jq '.[].assets[] | "\(.download_count)\t\(.name)"'`
- Scans / visites : **GoatCounter** (gratuit non commercial, sans cookies → sans bandeau) ; `?ref=affiche` dans l'URL du QR (paramètre reconnu par GoatCounter comme source) pour distinguer scans d'affiche et partages.
- Chiffres = ordres de grandeur (robots inclus).

## Nom de domaine

- Domaine racine **`stkanosipatrana.com`** (libre au 2026-11-30), à acheter chez **Cloudflare Registrar** (prix coûtant, WHOIS privé gratuit, renouvellement au même prix).
- L'album est servi sur le **sous-domaine `album.`** ; d'autres sous-domaines restent possibles gratuitement pour d'autres projets STK.
- À **acheter avant l'impression** et à **renouveler** (renouvellement automatique) tant que des affiches circulent.

## Jour J

- Heure de sortie : `2026-12-24T18:00:00+03:00` (15:00 UTC) — la page se déverrouille seule à cette heure (horloge du téléphone).
- La release (fichiers déjà envoyés en brouillon) est publiée **à 17:55** pour qu'aucun lien ne soit mort à 18:00 : action GitHub lancée à 17:20 (marge pour ses retards fréquents), qui attend 17:55 puis publie. Accès anticipé de 5 min possible pour qui devinerait les liens : accepté.
- **Une personne vérifie entre 17:55 et 18:00** et publie à la main si l'action n'est pas passée.
- Dépôt public obligatoire (Pages gratuit + fichiers de release téléchargeables sans compte) ; aucune donnée sensible dedans. Archivable après la sortie sans casser les liens.
- **Répétition complète** vers le 15/12 avec une fausse date et un faux fichier.

## Fichiers / UX

- État des MP3 au 2026-11-30 : 15 fichiers, 320 kbps, **non tagués** (un seul partiellement), **sans pochette intégrée**, noms bruts (`_2`, majuscules). Les originaux ne sont pas modifiés : un script produit des copies taguées et renommées.
- Tags ID3 complets : titre (avec accents), artiste, album, n° de piste, année, **pochette intégrée**.
- Noms de fichiers sans accents : `01 - Titre.mp3`.
- iPhone : un MP3 téléchargé va dans l'app Fichiers, pas dans Musique → mode d'emploi sur la page.
- Data mobile : ZIP complet **et** titres un par un.
- QR statique (pas de service de « QR dynamique ») ; test imprimé à la taille réelle.

## Reste à fournir

- [ ] Ordre des titres et titres exacts (avec accents) — ordre provisoire proposé dans `album.json`
- [x] Nom d'artiste dans les tags : **STK Anosipatrana** (provisoire)
- [ ] Pochette (image carrée, ≥ 1400 px)
- [ ] Liste définitive (15 ou jusqu'à 20 titres ?)
- [ ] Vrai nom de l'album
- [ ] Lien Drive de secours
