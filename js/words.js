// Chemistry key words and short meanings, shown under an explanation.
// One per line: word, other spellings: meaning. Plurals ending in s are found too.
const LIST = `
TLC, thin-layer chromatography: Thin-layer chromatography. Spots of a mixture climb a coated plate and separate.
Rf: How far a spot moved, divided by how far the solvent moved. Always between 0 and 1.
eluent, mobile phase: The liquid or gas that carries a mixture along in chromatography.
stationary phase: In chromatography, the part that stays still. In bacterial growth, when new cells are made as fast as old ones die.
silica: A white, polar powder used to coat TLC plates. Polar compounds stick to it.
chromatography: Separating a mixture by how well each part sticks to one thing and moves with another.
retention time: How long a compound takes to come through a chromatography column.
HPLC: High-performance liquid chromatography. A pump pushes a liquid through a packed column to separate a mixture.
recrystallisation, recrystallise, recrystallised: Cleaning a solid by dissolving it in hot solvent and letting pure crystals form as it cools.
filtrate: The liquid that passes through a filter.
mother liquor: The liquid left after crystals have formed in it.
reflux: Boiling a mixture under a condenser, so the vapour turns back to liquid and nothing is lost.
distillation: Separating liquids by boiling them and collecting the vapour as it cools.
steam distillation: Using steam to carry over an oil below its normal boiling point.
separating funnel: A glass funnel with a tap, used to split two liquids that don't mix.
extraction, extracted: Moving a compound from one liquid or solid into another solvent.
partition coefficient: How much of a compound goes into an oily solvent compared with water. Its log is log P.
log P: How much a neutral drug prefers oil to water. Above 0 means it prefers oil.
log D: Like log P, but it counts the ionised drug too, so it changes with pH.
drying agent: A salt, such as magnesium sulfate, that soaks up traces of water from a solvent.
melting point: The temperature at which a solid turns to liquid. A pure solid has a sharp one.
boiling point: The temperature at which a liquid turns to gas throughout.
limiting reagent: The reactant that runs out first. It decides how much product you can make.
percentage yield, yield: How much product you got, as a percentage of the most you could get.
theoretical yield: The most product you could make if nothing was lost.
mole, mol: An amount of a substance: its Mr in grams.
molarity: How many moles are in one litre of solution. Its unit is M or mol/L.
stoichiometry: The ratio in which chemicals react.
infrared, IR: Light below red that makes bonds vibrate. The pattern absorbed shows which groups are there.
fingerprint region: The part of an IR spectrum below 1500 cm⁻¹. Its pattern is different for every compound.
wavenumber: The unit used in IR, in cm⁻¹. A bigger number means more energy.
carbonyl: A carbon double-bonded to an oxygen, C=O.
functional group: The part of a molecule that decides how it reacts, such as O–H or C=O.
alcohol: A molecule with an O–H on a carbon that isn't part of a benzene ring.
phenol: An O–H joined straight to a benzene ring. It's a weak acid.
phenoxide: Phenol after it has lost H⁺, with a negative charge.
ether: An oxygen with a carbon group on each side, R–O–R.
aldehyde: A C=O at the end of a chain, with an H on it.
ketone: A C=O with a carbon on each side.
carboxylic acid: A –COOH group. It gives up H⁺ to become COO⁻.
carboxylate: A carboxylic acid that has lost its H⁺, COO⁻.
ester: A group made from an acid and an alcohol, –COO–. Water can split it.
amide: A C=O joined to a nitrogen. It's strong, flat and not basic.
amine: A nitrogen joined to carbon groups. It's usually basic.
anhydride: Two acids joined together with water lost. It reacts easily.
acid chloride, acyl chloride: A –COCl group. It reacts very fast with nucleophiles.
nitrile: A carbon triple-bonded to nitrogen, C≡N.
alkane: A hydrocarbon with only single bonds.
alkene: A hydrocarbon with a C=C double bond.
alkyne: A hydrocarbon with a C≡C triple bond.
haloalkane, alkyl halide, halogenoalkane: An alkane with a halogen, such as Cl or Br, on it.
halogen: An element from fluorine's group: F, Cl, Br or I.
aromatic: A flat ring with 4n + 2 shared π electrons, which makes it extra stable.
aniline: A benzene ring with an NH₂ on it.
epoxide: A three-membered ring with one oxygen. It's strained, so it opens easily.
heterocycle, heterocyclic, heteroaromatic: A ring with at least one atom that isn't carbon, such as N, O or S.
hydrocarbon: A molecule made only of carbon and hydrogen.
σ bond, sigma bond: A bond with electrons straight between the two atoms. Every bond has one.
π bond, pi bond, π-bond: The second or third bond between two atoms, above and below the line between them.
π electron, π-electron: Electrons in a π bond or shared around a ring.
sp³: Four groups around an atom, pointing to the corners of a tetrahedron, 109.5° apart.
sp²: Three groups around an atom, flat, 120° apart.
hybridisation, hybridised: Mixing an atom's orbitals so that they point in the right directions for bonding.
orbital: A space around an atom that can hold up to two electrons.
lone pair: Two outer electrons that aren't in a bond.
valence electron, valence: An electron in the outer shell. These make the bonds.
octet: A full outer shell of eight electrons.
formal charge: The charge an atom would have if every bond was shared equally.
Lewis structure: A drawing that shows bonds and lone pairs.
radical: An atom or molecule with an electron on its own. It's very reactive.
VSEPR: Electron pairs push each other as far apart as they can. This gives the shape of a molecule.
electron domain: A bond, a multiple bond or a lone pair. Each one counts once in VSEPR.
tetrahedral: Four groups pointing to the corners of a pyramid with a triangle base, 109.5° apart.
trigonal planar: Three groups in a flat triangle, 120° apart.
trigonal pyramidal: Three bonds and a lone pair, like a low pyramid. Ammonia is one.
octahedral: Six groups around an atom, 90° apart.
square planar: Four groups at the corners of a flat square.
electronegativity, electronegative: How strongly an atom pulls shared electrons towards itself.
dipole: One end slightly positive and the other slightly negative.
hydrogen bond, hydrogen bonding: A pull between an H on O, N or F and a lone pair on another O, N or F.
London force, London dispersion force, dispersion force: Weak pulls between all molecules, from brief shifts of their electrons.
van der Waals: Weak pulls between molecules that are close together.
polarizability, polarisability: How easily an electron cloud can be pushed out of shape.
hydrophobic: "Water-hating". It mixes with oil, not water.
hydrophilic: "Water-loving". It mixes well with water.
lipophilic: "Fat-loving". It dissolves in oils and crosses membranes.
polar: Having an uneven share of electrons, so it mixes with water.
non-polar: Sharing electrons evenly, so it mixes with oils.
delocalised, delocalisation: Electrons spread over several atoms instead of staying in one place.
resonance: When one drawing isn't enough, because electrons are shared over several places.
inductive effect: Pulling or pushing electrons along single bonds.
pKa: The pH at which half of an acid or base is ionised. A lower one means a stronger acid.
pH: A scale of how acidic something is. Each step of 1 is ten times.
Ka: A number for how much an acid splits in water. Bigger means stronger.
ionised, ionisation: Carrying a charge, usually after gaining or losing H⁺.
un-ionised: Not carrying a charge. This form crosses membranes best.
conjugate base: What's left of an acid after it loses H⁺.
conjugate acid: What a base becomes after it gains H⁺.
Henderson–Hasselbalch, Henderson-Hasselbalch: The equation that links pH, pKa and the ratio of the two forms.
buffer: A solution that keeps its pH steady when a little acid or alkali is added.
buffer capacity: How much acid or alkali a buffer can take before its pH changes much.
strong acid: An acid that splits up completely in water, such as HCl.
weak acid: An acid that only partly splits up in water.
zwitterion: A molecule with a positive and a negative charge at the same time.
isoelectric point, pI: The pH at which a molecule has no charge overall.
nucleophile, nucleophilic: Something with spare electrons that attacks a positive place.
electrophile, electrophilic: Something short of electrons that accepts a pair.
leaving group: The part that breaks off with its electrons in a reaction.
carbocation: A carbon with a positive charge and only three bonds.
SN1: Substitution in two steps. The leaving group goes first, leaving a carbocation.
SN2: Substitution in one step. The nucleophile attacks from behind as the other group leaves.
E2: Elimination in one step, using a strong base. It makes a C=C.
elimination: Losing a small molecule and making a C=C. With drugs, it means leaving the body.
substitution: Swapping one group for another.
addition: Two things join and nothing is lost.
electrophilic aromatic substitution: An electrophile swaps with an H on a benzene ring.
condensation: Joining two molecules and losing a small one, usually water.
hydrolysis, hydrolysed, hydrolyse: Splitting a molecule using water.
esterification: Making an ester from an acid and an alcohol.
acetylation, acetylated: Adding a CH₃CO group.
nitration, nitrated: Adding an NO₂ group.
hydrogenation: Adding H₂ across a double bond, using a metal catalyst.
Markovnikov: When HX adds to a C=C, the H goes to the carbon that already has more H atoms.
Friedel–Crafts, Friedel-Crafts: Joining a carbon group to a benzene ring, using AlCl₃.
oxidation, oxidised, oxidise: Losing electrons, losing H or gaining O.
reduction: Gaining electrons, gaining H or losing O.
oxidising agent: Something that takes electrons from something else.
catalyst: Something that speeds up a reaction without being used up.
intermediate: Something made part-way through a reaction and then used up.
transition state: The highest-energy point of a reaction step. It lasts only for an instant.
ortho: Next to each other on a benzene ring (1,2).
meta: One place apart on a benzene ring (1,3).
para: Opposite each other on a benzene ring (1,4). In other words it can mean "beside".
steric: To do with how much room groups take up.
Tollens: A silver solution that makes a mirror with aldehydes but not ketones.
Brady's reagent, 2,4-dinitrophenylhydrazine: Gives an orange solid with aldehydes and ketones.
hemiacetal: A carbon with an O–H and an O–R, made when an alcohol adds to an aldehyde.
acetal: A carbon with two O–R groups, made from an aldehyde and two alcohols.
polymer: A long chain made by joining many small units.
monomer: The small unit that a polymer is made from.
isomer: Molecules with the same formula but arranged differently.
stereoisomer: The same atoms joined in the same order but arranged differently in space.
structural isomer, constitutional isomer: The same formula, but atoms joined in a different order.
enantiomer: One of two mirror-image molecules that can't be laid on top of each other.
diastereomer, diastereoisomer: Stereoisomers that aren't mirror images.
chiral, chirality: Different from its mirror image, like a left and a right hand.
chiral centre, stereocentre: An atom, usually carbon, with four different groups on it.
meso: "Meso" means middle. In chemistry, it's a molecule with chiral centres that is still the same as its mirror image.
racemic, racemate: An equal mix of two mirror-image forms. It doesn't turn polarised light.
racemisation, racemise: Turning one mirror-image form into an equal mix of both.
enantiomeric excess, ee: How much more of one mirror-image form there is than the other, as a percentage.
optical rotation, specific rotation: How far a chiral compound turns polarised light.
plane-polarised light, polarised light: Light that vibrates in only one direction.
polarimeter: The instrument that measures how far a solution turns polarised light.
CIP: The rules for ranking groups by atomic number, used to give R, S, E and Z.
conformation: A shape a molecule can take by twisting its single bonds.
equatorial: Pointing outwards from a chair ring, where there's more room.
axial: Pointing straight up or down from a chair ring, where it's more crowded.
eclipsed: Bonds lined up with each other, which costs energy.
staggered: Bonds in the gaps between each other, which is more stable.
amino acid: A molecule with an NH₂, a COOH and a side chain on one carbon. Proteins are made of these.
peptide bond: The amide link between two amino acids.
peptide: A short chain of amino acids.
disulfide: An S–S link between two cysteines.
α-helix, alpha helix: A coil in a protein, held by hydrogen bonds.
β-sheet, β-pleated sheet: Stretches of protein chain side by side, held by hydrogen bonds.
primary structure: The order of the amino acids in a protein.
secondary structure: Local folds in a protein, such as helices and sheets.
tertiary structure: The whole 3D shape of one protein chain.
quaternary structure: Several protein chains working together.
enzyme: A protein that speeds up one reaction in the body.
alkaloid: A basic nitrogen compound made by a plant, such as morphine.
pyridine: A six-membered aromatic ring with one nitrogen. It's a weak base.
pyrrole: A five-membered aromatic ring with one N–H. It isn't basic.
imidazole: A five-membered aromatic ring with two nitrogens. It's in histidine.
nucleoside: A base joined to a sugar.
nucleotide: A base, a sugar and a phosphate. DNA and RNA are made of these.
prodrug: A drug given in an inactive form that the body turns into the active one.
bioisostere: A group that can replace another and keep the same effect.
monosaccharide: A single sugar unit, such as glucose.
disaccharide: Two sugar units joined, such as sucrose.
polysaccharide: Many sugar units joined, such as starch.
glycoside, glycosidic bond, glycosidic: A sugar joined to something else through its first carbon.
anomer, anomeric: Two forms of a ring sugar that differ only at carbon 1.
mutarotation: The slow change in rotation as α and β sugars swap in water.
reducing sugar: A sugar whose ring can open, so it can reduce a test reagent.
aldose: A sugar with an aldehyde.
ketose: A sugar with a ketone.
Fischer projection: A flat way to draw sugars. Lines across point towards you.
Haworth projection: A way to draw a sugar's ring, seen from the side.
glucuronic acid, glucuronide: A form of glucose that the liver joins to drugs so they leave in urine.
terpene, terpenoid: A natural compound built from five-carbon isoprene units.
isoprene: The five-carbon unit that terpenes are built from.
steroid: A natural compound with four joined rings, such as cholesterol.
fatty acid: A long carbon chain with a COOH at the end.
triglyceride: Three fatty acids joined to glycerol. It's the main kind of fat.
phospholipid: A fat with a phosphate head. Cell membranes are made of these.
mass spectrometry, mass spectrum, MS: Weighing molecules by turning them into ions.
molecular ion: The whole molecule with one electron knocked off. It gives the molecular mass.
m/z: Mass divided by charge, the scale along the bottom of a mass spectrum.
base peak: The tallest peak in a mass spectrum, set to 100%.
fragment, fragmentation: A piece of a bigger molecule. In a mass spectrometer, molecules break into these.
isotope: Atoms of the same element with different numbers of neutrons.
electrospray: A gentle way to make ions for mass spectrometry. It keeps big molecules whole.
degree of unsaturation, degrees of unsaturation: How many rings and π bonds a molecule has.
half-life: The time for half of something to go.
rate constant: The number, k, that links rate to concentration. Bigger means faster.
rate-determining step: The slowest step, which sets the speed of the whole reaction.
zero order, zero-order: The same amount goes in each unit of time, whatever the concentration.
first order, first-order: The same fraction goes in each unit of time.
second order, second-order: The rate depends on concentration squared, or on two concentrations.
shelf life, shelf-life: How long a medicine can be kept. It's often the time to lose 10%.
Arrhenius: The equation that links rate to temperature.
activation energy: The least energy molecules need in order to react.
enthalpy: Heat energy taken in or given out. Its symbol is ΔH.
entropy: How spread out or disordered things are. Its symbol is ΔS.
free energy, Gibbs: ΔG = ΔH − TΔS. If it's negative, the change can happen by itself.
exothermic: Gives out heat.
endothermic: Takes in heat.
equilibrium: The point where the forward and backward changes happen at the same speed.
spontaneous: Able to happen by itself, though it might be slow.
ligand: A molecule or ion that gives a lone pair to a metal.
chelate, chelation, chelating, chelator: Holding a metal at two or more points, like a claw.
didentate, bidentate: Holds a metal at two points.
monodentate: Holds a metal at one point.
coordination number: How many atoms are joined to a metal.
transition metal: A metal from the middle block of the periodic table, such as iron or copper.
haem: The flat ring with iron in it that carries oxygen in blood.
Lewis acid: Something that accepts a pair of electrons.
Lewis base: Something that gives a pair of electrons.
w/v: Weight in volume. 1% w/v is 1 g in 100 mL.
w/w: Weight in weight. 1% w/w is 1 g in 100 g.
v/v: Volume in volume. 1% v/v is 1 mL in 100 mL.
ppm: Parts per million. In water, 1 ppm is 1 mg in a litre.
solubility: How much of something can dissolve in a set amount of liquid.
solubility product, Ks: The limit for a salt's ions in water. Go past it and solid forms.
saturated solution: Holding as much dissolved material as it can.
common ion effect, common ion: Adding an ion that's already there makes a salt less soluble.
dissolution: The process of a solid dissolving.
Noyes–Whitney, Noyes-Whitney: The equation for how fast a solid dissolves.
diffusion: Movement from where there's more to where there's less.
diffusion coefficient: How easily something moves through a material.
Fick: Says that things diffuse faster with a bigger area, a bigger difference and a thinner barrier.
diffusion layer: The thin, still layer of liquid around a dissolving particle.
polymorph, polymorphism: The same solid with its molecules packed in a different way.
amorphous: A solid with no regular pattern. It dissolves faster but is less stable.
crystalline: A solid with a regular, repeating pattern.
osmosis: Water moving through a membrane towards the stronger solution.
osmotic pressure: The pressure needed to stop osmosis.
isotonic: The same strength as blood or tears, so cells don't swell or shrink.
hypertonic: Stronger than blood, so cells shrink.
hypotonic: Weaker than blood, so cells swell.
colligative: A property that depends on how many particles are dissolved, not which ones.
osmolarity: How many moles of dissolved particles are in a litre.
vapour pressure: The push from the vapour above a liquid.
Raoult: Each liquid in a mixture gives vapour in step with its share of the mixture.
absorbance: How much light a solution takes in. It has no unit.
transmittance: The share of light that gets through.
Beer–Lambert, Beer-Lambert: A = εcl. Absorbance goes up in step with concentration.
chromophore: The part of a molecule that absorbs UV or visible light.
calibration curve, calibration: A graph made from known samples, used to read off an unknown.
surface tension: The pull at a liquid's surface that makes it act like a skin.
interfacial tension: The pull at the boundary between two liquids that don't mix.
surfactant: A molecule with a water-loving head and an oil-loving tail. Soap is one.
micelle: A tiny ball of surfactant with the oily tails hidden inside.
critical micelle concentration, CMC: The concentration at which surfactants start to make micelles.
HLB: A scale from oil-loving (low) to water-loving (high) for surfactants.
wetting: How well a liquid spreads over a solid.
contact angle: The angle where a drop meets a solid. A small one means it spreads well.
adsorption, adsorbed: Sticking to a surface.
absorption: Taking something in, such as a drug into the blood or light into a molecule.
Langmuir: A model in which a surface fills up with just one layer of molecules.
colloid: Tiny particles spread through something else, too small to settle.
zeta potential: The charge around a particle. A large one keeps particles apart.
emulsion: Tiny drops of one liquid spread through another that it doesn't mix with.
emulsifier, emulsifying agent: Something that stops the drops in an emulsion from joining up.
creaming: Drops rising or sinking in an emulsion. Shaking puts it right.
coalescence: Drops joining into bigger ones for good.
cracking: An emulsion splitting into two layers for good.
phase inversion: An emulsion swapping from oil-in-water to water-in-oil, or the other way.
flocculation, flocculated: Particles gathering in loose clumps that shake apart easily.
deflocculated: Particles that stay separate and settle slowly into a hard layer.
caking: Particles packing into a hard layer that won't shake up.
suspension: Solid particles spread through a liquid.
sedimentation: Particles sinking to the bottom.
Stokes: The equation for how fast particles sink or rise. Bigger ones are much faster.
viscosity: How thick a liquid is and how slowly it flows.
Ostwald ripening: Small particles dissolve and big ones grow.
levigation: Rubbing a powder with a little liquid to make a smooth paste.
pharmacopoeia: The official book of standards for medicines.
monograph: One entry in a pharmacopoeia, with the tests a medicine must pass.
assay: A test that measures how much of the drug is there.
excipient: Any part of a medicine that isn't the drug.
disintegrant: Makes a tablet break up in water.
lubricant: Stops a tablet from sticking to the machine.
diluent, filler: Adds bulk, so a tablet is big enough to handle.
binder: Holds a tablet's powder together.
glidant: Helps powder flow.
granulation, granule: Sticking powder into larger grains so that it flows and packs well.
enteric coating, enteric: A coating that survives the stomach and dissolves in the intestine.
bioavailability: The share of a dose that reaches the blood unchanged.
first-pass metabolism, first pass: The liver breaking down a drug before it reaches the rest of the body.
AUC: The area under a graph of blood level against time. It shows how much drug got in.
volume of distribution: How widely a drug spreads. A big one means it has left the blood for the tissues.
clearance: How much blood is cleaned of a drug each minute.
displacement value: How many grams of a drug take the place of 1 g of suppository base.
transdermal: Through the skin and into the blood.
stratum corneum: The outer, dead layer of skin. It's the main barrier.
aerosol: Tiny drops or particles floating in a gas.
propellant: The gas that pushes a dose out of an inhaler.
antioxidant: Something that slows damage by oxygen.
preservative: Stops microbes from growing in a medicine.
prokaryote, prokaryotic: A simple cell with no nucleus, such as a bacterium.
eukaryote, eukaryotic: A cell with a nucleus, such as ours.
peptidoglycan: The mesh that makes a bacterium's wall strong. We don't have it.
Gram-positive, Gram positive: Bacteria with a thick wall. They stain purple.
Gram-negative, Gram negative: Bacteria with a thin wall and an outer membrane. They stain pink.
outer membrane: The extra layer around Gram-negative bacteria that keeps many drugs out.
lipopolysaccharide, LPS: The sugary fat in the outer membrane of Gram-negative bacteria. It's toxic.
endotoxin: The toxic part of a Gram-negative wall. It causes fever.
exotoxin: A poisonous protein that bacteria release.
teichoic acid: A chain found in the wall of Gram-positive bacteria.
porin: A small channel through the outer membrane of Gram-negative bacteria.
ribosome: The part of a cell that makes protein.
plasmid: A small extra loop of DNA that can carry resistance.
conjugation: In bacteria, two cells joining to pass DNA across. In a molecule, double bonds taking turns with single ones.
flagellum, flagella: A long tail that a bacterium uses to swim.
pili, pilus, fimbriae: Short hairs that help bacteria stick, or pass DNA across.
capsule: A slippery sugar coat around some bacteria. (Also a medicine in a shell.)
endospore, spore: A tough, sleeping form of some bacteria. It survives boiling.
binary fission: One cell copies its DNA and splits into two.
generation time: How long a population takes to double.
log phase: When bacteria double at a steady, fast rate.
lag phase: When bacteria are getting ready and not yet dividing.
CFU, colony forming unit: Colony forming unit. A living cell or clump that grows into one colony.
colony: A visible pile of cells that grew from one cell or clump.
autoclave: A machine that kills all microbes with steam under pressure, usually at 121 °C.
agar: A jelly from seaweed used to grow microbes on.
selective medium, selective media: Food that lets some microbes grow and stops others.
differential medium, differential media: Food that shows a difference between microbes, often by colour.
Gram stain: A purple and pink stain that sorts bacteria into two groups.
mordant: Something that fixes a dye in place. In the Gram stain it's iodine.
hazard group: A number from 1 (safe) to 4 (most dangerous) for microbes.
β-lactam: A four-sided ring with an amide in it. Penicillins need it to work.
β-lactamase: An enzyme that breaks the β-lactam ring and makes bacteria resistant.
transpeptidase: The enzyme that links up a bacterium's wall. Penicillin blocks it.
MRSA: Staphylococcus aureus that resists nearly all penicillins.
MIC: The lowest concentration of an antibiotic that stops visible growth.
selective toxicity, selectively toxic: Harming the microbe but not the person.
antimicrobial stewardship, stewardship: Using antibiotics only when needed, so that they keep working.
folate: A vitamin needed to make DNA. Bacteria make their own.
macrolide: A type of antibiotic, such as erythromycin, that stops bacteria making protein.
aminoglycoside: A type of antibiotic, such as gentamicin, that is very water-soluble and given by injection.
ergosterol: The fat that keeps a fungus's membrane firm. We have cholesterol instead.
azole: An antifungal, such as fluconazole, that stops ergosterol being made.
cytochrome P450, P450, CYP2C9: Liver enzymes that break down many drugs.
fomite: An object that carries germs, such as a door handle.
vector: A living carrier of a germ, such as a mosquito.
reservoir: The place where a germ normally lives, or the part of a patch that holds the drug.
enveloped, viral envelope, lipid envelope: Having a thin fatty layer, as some viruses do. Soap destroys it.
live attenuated, attenuated: A living but weakened germ, used in some vaccines.
toxoid: A toxin made harmless, used in a vaccine.
herd immunity: When enough people are immune that a disease can't spread.
co-spot: Two samples put on the same place on a TLC plate. If they make one spot, they may be the same.
solvent front: The highest point the solvent reached on a TLC plate.
baseline: The pencil line where spots start on a TLC plate.
solvent: The liquid that something dissolves in.
solute: The thing that is dissolved.
dichloromethane, DCM: CH₂Cl₂. A heavy solvent that sinks below water.
trichloromethane, chloroform: CHCl₃. A heavy solvent that sinks below water.
diethyl ether: A light solvent that floats on water. It catches fire very easily.
acetone, propanone: The simplest ketone, and a common solvent.
eugenol: The oil that gives cloves their smell. It's a phenol.
paracetamol: A painkiller with a phenol and an amide.
phenacetin: An old painkiller, made from paracetamol by turning its O–H into an ether.
4-aminophenol: The starting material for paracetamol. It has an NH₂ and an O–H on a ring.
aspirin: A painkiller made from salicylic acid. It has an ester and a COOH.
ibuprofen: A painkiller that is a carboxylic acid with one chiral centre.
benzene: A flat ring of six carbons that share six electrons.
Mr, RMM, molar mass: The mass of one mole, in g/mol.
density: How much is packed into a space. For a liquid, it's mass divided by volume.
hydrate, monohydrate: Something with water added. A crystal hydrate has water held inside it.
anhydrous: With no water in it.
water of crystallisation: Water held inside a crystal, such as the 5H₂O in CuSO₄·5H₂O.
condenser: A glass tube cooled by water that turns vapour back to liquid.
volatile: Turns to vapour easily.
IUPAC: The system for naming molecules, so each one has one clear name.
E isomer, Z isomer, E/Z: E means the higher-priority groups are on opposite sides of a C=C. Z means the same side.
cis: On the same side.
trans: On opposite sides.
triplet: Two electrons on their own with spins lined up, as in normal oxygen.
trigonal bipyramidal: Five groups: three round the middle at 120° and one above and one below.
ethyne: HC≡CH, the simplest alkyne.
ethene: H₂C=CH₂, the simplest alkene.
primary: First or main. For a carbon, it means joined to one other carbon. For amines, count the carbons on the nitrogen.
secondary: Second. For a carbon, it means joined to two other carbons. For amines, count the carbons on the nitrogen.
tertiary: Third. For a carbon, it means joined to three other carbons. For amines, count the carbons on the nitrogen.
propagation: The steps of a chain reaction that keep it going.
homolytic: A bond breaking so that each atom keeps one electron.
unsaturated: Having at least one C=C or C≡C.
bromine water: An orange solution that loses its colour with a C=C.
ring strain, angle strain, torsional strain: Energy stored when bonds are bent or squeezed from their best position.
cycloalkane, cyclopropane, cyclohexane: A ring of carbons with only single bonds.
SPF: Sun protection factor. It measures protection against UV-B, which causes sunburn.
opioid: A drug that acts like morphine to relieve strong pain.
essential amino acid: One that the body can't make, so you have to eat it.
dipeptide, tripeptide, tetrapeptide: Two, three or four amino acids joined together.
residue: What's left behind. In a peptide, it means one of the amino acids.
indole: A benzene ring joined to a pyrrole ring. It's in tryptophan and serotonin.
aciclovir: A drug for herpes. A viral enzyme switches it on, and then it stops DNA being made.
thymidine kinase: A herpes enzyme that adds the first phosphate to aciclovir.
neuraminidase: The enzyme that flu uses to let new viruses leave a cell.
retrovirus: A virus that copies its RNA into DNA, such as HIV.
phosphodiester bond, phosphodiester: The link that joins the units of DNA and RNA.
malaria, Plasmodium: Malaria is an illness caused by the parasite Plasmodium, spread by mosquitoes.
quinine: A malaria drug from the bark of the Cinchona tree.
chloroquine: A malaria drug that is a weak base, so it gets trapped in the parasite's acidic vacuole.
vacuole: A bag inside a cell.
protonated: Having gained an H⁺.
phytochemistry: The study of the compounds in plants.
secondary metabolite: A compound a plant makes for defence or colour, not for basic growth. Many are drugs.
herbal medicine: A medicine made from plants. It can still cause side effects and interactions.
order of reaction, overall order: How strongly the rate depends on concentration. Add up the powers.
rate equation: Shows how the rate depends on each concentration.
bond enthalpy: The energy needed to break one mole of a bond.
enthalpy of formation: The heat change when one mole of a compound is made from its elements.
closed system: Energy can get in and out, but matter can't.
open system: Both energy and matter can get in and out.
isolated system: Neither energy nor matter can get in or out.
hard acid: A small metal ion with a high charge, such as Fe³⁺. It likes oxygen.
soft acid: A large metal ion with a low charge, such as Hg²⁺. It likes sulfur.
hard base: Holds its electrons tightly, such as oxygen.
soft base: Holds its electrons loosely, such as sulfur.
donor atom: The atom in a ligand that gives its lone pair to the metal.
EDTA: A ligand that grips a metal at six points.
cisplatin: A platinum drug for cancer. It joins to DNA.
stock solution, stock: A strong solution that you dilute before use.
dilution, diluted, dilute: Making a solution weaker by adding more solvent.
mM: Millimolar. A thousandth of a mole in each litre.
mmol: A thousandth of a mole.
Kw: [H⁺] × [OH⁻] in water. It's 10⁻¹⁴ at 25 °C.
pOH: Like pH, but for OH⁻. At 25 °C, pH + pOH = 14.
surface area: How much outside there is. Smaller particles have more for the same weight.
milled, milling: Grinding into smaller particles.
Cs: The most drug that can dissolve, or the solubility at the particle's surface.
colon: The large intestine. It has lots of bacteria.
osmotic laxative: A medicine that pulls water into the bowel.
semi-permeable: Lets small molecules such as water through, but not larger ones.
mole fraction: The share of all the molecules that are one kind.
freezing point: The temperature at which a liquid turns solid. Dissolved particles lower it.
Lipinski: Rules for drugs taken by mouth: mass under 500, log P under 5, and not too many hydrogen bonds.
paracellular: Between cells. Small, water-loving drugs go this way.
transcellular: Straight through cells. Fat-soluble drugs go this way.
ion trapping: A drug gets charged in one place and then can't cross back.
octanol: An oily alcohol used to stand for a cell membrane when measuring log P.
crystal habit, habit: The outer shape of a crystal, such as a needle or a plate.
unit cell: The smallest block that repeats to make a crystal.
supersaturated, supersaturation: Holding more dissolved material than it should, so crystals are about to form.
pre-formulation: Finding out about a drug's properties before making it into a medicine.
formulation: The drug and everything mixed with it to make a medicine.
blank, reference blank: A sample with everything except the drug, used to set zero.
monochromator: The part that picks out one wavelength of light.
cuvette: The small clear cell that holds a sample in a spectrophotometer.
path length: How far light travels through the sample, usually 1 cm.
wavelength: The length of one wave of light. It sets the colour.
adsorbent: The solid that things stick to, such as charcoal.
adsorbate: The substance that sticks to the surface.
activated charcoal, charcoal: Carbon with a huge surface that some poisons stick to.
anionic: Having a negative charge.
cationic: Having a positive charge.
non-ionic: Having no charge.
interface: The boundary between two things that don't mix.
oil-in-water, o/w: Drops of oil in water. It washes off easily.
water-in-oil, w/o: Drops of water in oil. It's greasy and holds moisture in.
occlusive: Covers the skin and keeps water in.
microemulsion: An emulsion with drops so small that it looks clear.
shear-thinning: Gets thinner when shaken or stirred, then thickens again.
suspending agent: Thickens a liquid so that particles sink slowly.
redisperse, redisperses: To mix evenly again when shaken.
diffusible: Light enough to stay spread out for long enough to pour a dose.
wetting agent: Helps a liquid spread over a powder that repels water.
counterfeit: A fake medicine, labelled to trick people.
substandard: A real medicine that fails its quality tests.
British Pharmacopoeia, BP: The UK's official book of standards for medicines.
compendia: Books that collect standards or information about medicines.
disintegration: A tablet breaking into small pieces in liquid.
uniformity of weight: A check that tablets in a batch weigh nearly the same.
related substance: An impurity left from making the drug or from it breaking down.
dosage form: The form a medicine comes in, such as a tablet or cream.
immediate-release, immediate release: Lets the drug out straight away.
modified-release, extended-release, modified release: Lets the drug out slowly or later. Don't crush it.
effervescent: Fizzes in water, making CO₂.
magnesium stearate: A powder that stops tablets sticking to the machine. Too much slows dissolving.
capping: The top of a tablet splitting off, often from trapped air.
sublingual, under the tongue: Placed under the tongue. The drug misses the liver at first.
glyceryl trinitrate, GTN: A drug for angina that releases nitric oxide and widens blood vessels.
pessary, pessaries: A solid medicine put into the vagina.
suppository, suppositories: A solid medicine put into the rectum, where it melts or dissolves.
parenteral: Given without going through the gut, usually by injection.
bolus: A dose given all at once.
intravenous, IV: Into a vein. All of the dose reaches the blood.
intramuscular, IM: Into a muscle.
subcutaneous: Into the fat under the skin, as with insulin.
deltoid: The muscle at the top of the arm.
systemic: Reaching the whole body through the blood.
topical: Acting where it's put, such as on the skin.
dermis: The middle layer of skin, with blood vessels, glands and hairs.
epidermis: The outer part of the skin.
keratinocyte: The main cell type in the outer skin.
hypodermis: The layer of fat under the skin.
spacer: A tube that slows an inhaler's spray, so more reaches the lungs.
micron, µm: A thousandth of a millimetre. Particles of 1 to 5 µm reach deep into the lungs.
olfactory region, olfactory: The top of the nose, used for smell. It's close to the brain.
ionic strength: How many ions are in a solution. It changes how fast charged molecules react.
photolysis: Being broken down by light.
microorganism, microbe: A living thing too small to see, such as a bacterium.
decontamination, disinfectant: Killing or removing microbes from a surface. A disinfectant is the chemical that does it.
containment level: How strict a lab's safety rules are, from 1 to 4. It matches the hazard group.
Clostridioides difficile, C. difficile: A gut bacterium that grows after antibiotics and causes severe diarrhoea.
Candida, yeast: Yeast is a single-celled fungus. Candida is one that causes thrush.
chromosome: A long piece of DNA. Bacteria have one loop of it.
protoplast: A Gram-positive cell that has lost its whole wall.
spheroplast: A Gram-negative cell that has lost its wall but still has its outer membrane.
mesophile, mesophilic: Grows best at middle temperatures, such as 37 °C.
psychrophile, psychrophilic: Grows best in the cold.
thermophile, thermophilic: Grows best in heat.
heterotroph, chemoheterotroph: Gets carbon from ready-made food, not from CO₂.
facultative anaerobe, facultative: Can live with or without oxygen.
obligate: Must. An obligate anaerobe must live without oxygen.
turbidity: Cloudiness. More cells make a liquid cloudier.
Coulter counter: A machine that counts cells as each one blocks a current.
serial dilution, dilution series: Diluting step by step, usually ten times each.
septum: The new wall that grows across a bacterium as it splits.
resolution: How well you can see two close things as separate.
magnification: How much bigger something looks.
electron microscope, electron microscopy: Uses electrons instead of light, so it shows far more detail.
genus: The first part of a species' name. It has a capital letter.
species: In chemistry, any atom, ion or molecule. In biology, one kind of living thing.
inoculum: The microbes you put in to start a culture.
culture: Microbes grown on purpose in food.
catalase: An enzyme that makes hydrogen peroxide bubble. Staphylococci have it.
coagulase: An enzyme that clots plasma. Staphylococcus aureus has it.
MacConkey: Agar that lets Gram-negatives grow and turns lactose users pink.
penicillin: An antibiotic that stops bacteria finishing their wall.
bactericidal: Kills bacteria.
bacteriostatic: Stops bacteria growing but doesn't kill them.
therapeutic index: The gap between a dose that works and one that harms.
gentamicin: An aminoglycoside antibiotic. Levels are checked because it can harm the kidneys and hearing.
resistance, resistant: When a drug no longer works on a microbe.
virus: Genes in a protein coat. It can only copy itself inside a cell.
fungus, fungi, fungal: Living things such as yeast and mould. Their cells are more like ours than bacteria's are.
protozoan, protozoa: A single-celled living thing with a nucleus, such as the malaria parasite.
nematode: A roundworm, such as threadworm.
chain of infection: The six links that let a germ pass from one person to the next.
vaccine: Trains the immune system using a harmless form or part of a germ.
subunit: One part of a ribosome or protein. A subunit vaccine uses just a piece of the germ.
conjugate vaccine: A sugar from a germ joined to a protein, so that babies respond well.
adjuvant: Added to a vaccine to make the immune system respond more.
passive immunity, passive: Ready-made antibodies from someone else. It works at once but fades.
cold chain: Keeping a vaccine at 2 to 8 °C all the way to the patient.
airborne: Spread by tiny bits that float in the air.
vertical transmission: From mother to baby.
vehicle-borne: Spread by something many people take in, such as water or food.
vector-borne: Spread by a living carrier, such as a mosquito.
villi: Tiny finger-shaped folds that give the small intestine a huge surface.
DNA: Two long strands that carry genes. Its sugar has no O–H at position 2′.
RNA: A single strand copied from DNA. Its sugar has an O–H at position 2′, so it breaks more easily.
ΔG: Free energy change. Negative means it can happen by itself.
ΔH: Heat taken in (+) or given out (−).
ΔS: Change in disorder. Positive means more disorder.
tetracycline: An antibiotic that stops bacteria making protein. Metals such as calcium stop it being absorbed.
haemoglobin: The protein in red blood cells that carries oxygen.
[α]: Specific rotation: how far a chiral compound turns light at a standard strength and tube length.
microgram, µg: A millionth of a gram, or a thousandth of a milligram.
milligram: A thousandth of a gram.`;

const mean = new Map(), title = new Map(), words = [];
LIST.trim().split('\n').forEach(l => {
  const i = l.indexOf(': '), all = l.slice(0, i).replace('2,4-', '2¸4-').split(', ').map(w => w.replace('¸', ',')), key = all[0];
  mean.set(key, l.slice(i + 2)); all.forEach(w => { title.set(w.toLowerCase(), key); words.push(w); });
});
const safe = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const find = new RegExp(`(?<![\\p{L}\\p{N}])(${words.sort((a, b) => b.length - a.length).map(safe).join('|')})s?(?![\\p{L}\\p{N}])`, 'giu');
// Short names such as IR and Ks must match exactly, capitals and all.
const exact = new Set(words.filter(w => w.length < 5 && /[A-Z]/.test(w)));
const short = new Set([...exact].map(w => w.toLowerCase()));
export function keyWords(texts, max = 8) {
  const got = new Map();
  texts.forEach(t => { for (const [, w] of String(t).replace(/\*\*/g, '').matchAll(find)) {
    if (got.size >= max) return;
    if (short.has(w.toLowerCase()) && !exact.has(w)) continue;
    const k = title.get(w.toLowerCase());
    got.set(k, mean.get(k));
  } });
  return [...got];
}
