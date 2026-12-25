/* PhysicsLab v9.97a — authored offline theory bank.
   Cards are intentionally concise: concept -> formula -> trap -> recall check.
   `keys` match and canonicalise the varied topic labels used by MCQ/PYQ banks. */
(function (w) {
  'use strict';
  var C = [];
  function add(chapter, title, keys, concept, formula, trap, check) {
    C.push({ chapter: chapter, title: title, keys: keys, body:
      'Concept: ' + concept + '\n' +
      (formula ? 'Formula: ' + formula + '\n' : '') +
      (trap ? 'Trap: ' + trap + '\n' : '') +
      'Remember: ' + check });
  }

  /* Mechanics */
  add('Units & Dimensions','Dimensions & dimensional analysis',['dimension','unit systems','unit of physical'],
    'Dimensions describe how a quantity depends on M, L, T and other base quantities. A valid physical equation must be dimensionally homogeneous.',
    '[Q] = M^a L^b T^c; equate powers on both sides.','A dimensionally correct equation can still be physically wrong; pure numbers and angle functions cannot be found by this method.','First check homogeneity, then substitute units only at the end.');
  add('Units & Dimensions','Errors, significant figures & least count',['error','significant','least count'],
    'Random errors reduce by repeated readings; systematic errors need calibration. Report only digits justified by the instrument.',
    'For products: Δz/z = Δx/x + Δy/y. For z=x^n: Δz/z = |n|Δx/x.','Do not add percentage errors for addition; add absolute errors there.','The final uncertainty and measured value must use the same decimal place.');
  add('Units & Dimensions','Vernier calipers & screw gauge',['vernier','calliper','screw gauge'],
    'Read the main scale just before the zero, then add the coinciding division multiplied by least count; apply zero correction with its sign.',
    'Reading = MSR + n×LC − zero error.','Zero correction is the negative of zero error.','Close the jaws first: a positive zero error must be subtracted.');
  add('Kinematics','Equations and graphs of motion',['equations of motion','graph based','velocity-time','v-t','variable acceleration','motion under gravity'],
    'Slope and area give the physics: slope of x–t is velocity, slope of v–t is acceleration, and area under v–t is displacement.',
    'v=u+at; s=ut+{{f:1|2}}at^2; v^2=u^2+2as (constant a only).','Never use constant-acceleration equations when acceleration varies.','On a v–t graph, signed area gives displacement; total absolute area gives distance.');
  add('Kinematics','Projectile motion',['projectile'],
    'Horizontal and vertical motions share the same time but are otherwise independent; horizontal acceleration is zero and vertical acceleration is −g.',
    'T={{f:2u sin theta|g}}; H={{f:u^2 sin^2 theta|2g}}; R={{f:u^2 sin 2theta|g}}.','Range formula assumes launch and landing at the same level.','Resolve the launch velocity first, then use one common time.');
  add('Kinematics','Relative velocity & river boats',['river boat','relative velocity'],
    'Velocity of A relative to B is the vector difference of their ground velocities.',
    'vec(v)_{A/B}=vec(v)_A−vec(v)_B.','Shortest time and shortest path across a river are different headings.','Draw the velocity triangle before using magnitudes.');
  add('Laws of Motion','Newton laws, free-body diagrams & equilibrium',['newtons','resultant','equilibrium','blocks in contact'],
    'Isolate one body, draw only forces acting on it, choose axes, then apply Newton’s second law component-wise.',
    'sum vec(F)=m vec(a); equilibrium means sum vec(F)=0.','Action and reaction act on different bodies, so they never cancel on one free-body diagram.','A clean FBD is the solution’s first equation.');
  add('Laws of Motion','Friction and inclined planes',['friction','inclined plane','trolley'],
    'Static friction adjusts up to a limiting value; kinetic friction acts after slipping begins and opposes relative motion.',
    'f_s <= mu_s N; f_{s,max}=mu_s N; f_k=mu_k N.','Friction is not always μN and does not always oppose the body’s velocity.','Decide the tendency of slipping before choosing friction’s direction.');
  add('Circular Motion','Circular dynamics & banking',['uniform circular','non uniform','banked','centripetal'],
    'Centripetal force is not a new force; it is the inward resultant of real forces. Tangential force changes speed.',
    'a_r=v^2/r=omega^2 r; tan theta=v^2/(rg) for ideal banking.','Do not add “mv²/r” as an extra force in an inertial-frame FBD.','Write the radial force balance toward the centre.');
  add('Work, Power & Energy','Work–energy and power',['energy','work','power','variable friction'],
    'Net work changes kinetic energy; conservative work is the negative change in potential energy.',
    'W_net=ΔK; P=dW/dt=vec(F)·vec(v); K={{f:1|2}}mv^2.','Potential energy belongs to a system and its zero is arbitrary.','Use energy when forces vary but initial and final states are known.');
  add('Impulse & Momentum','Impulse, momentum & collisions',['collision','elastic collision','inelastic','momentum'],
    'External impulse changes total momentum. Momentum is conserved during an isolated collision; kinetic energy only in an elastic collision.',
    'vec(J)=int vec(F)dt=Δvec(p).','Momentum conservation is vectorial; “inelastic” does not mean momentum is lost.','Check external impulse before declaring momentum conserved.');
  add('Center of Mass','Centre of mass & system motion',['center of mass','centre of mass','motion of center'],
    'The centre of mass responds only to the net external force; internal forces cannot accelerate the system COM.',
    'vec(R)={{f:sum m_i vec(r)_i|sum m_i}}; M vec(a)_{CM}=vec(F)_{ext}.','The COM need not lie inside the material body.','For explosions, track the COM as if the internal event never happened.');
  add('Rotational Mechanics','Torque, angular momentum & conservation',['angular momentum','fixed axis','rotational kinematics'],
    'Torque changes angular momentum. For a fixed axis and constant moment of inertia, rotational equations mirror linear motion.',
    'vec(tau)=dvec(L)/dt; L=Iomega; tau=Ialpha.','L=Iω is simplest for a rigid body about a symmetry/fixed axis; in general use r×p.','No external torque means angular momentum—not necessarily angular speed—is constant.');
  add('Rotational Mechanics','Moment of inertia & axis theorems',['moment of inertia'],
    'Moment of inertia measures rotational inertia and depends on mass distribution and chosen axis.',
    'I=sum m_i r_i^2; I=I_CM+Md^2; I_z=I_x+I_y for a planar lamina.','Parallel-axis theorem requires one axis through the COM and the axes must be parallel.','Mass farther from the axis contributes with r².');
  add('Rotational Mechanics','Rolling without slipping',['rolling','combined translational'],
    'Pure rolling combines translation of the COM with rotation about the COM; the contact point is instantaneously at rest.',
    'v_CM=omega R; K={{f:1|2}}Mv_CM^2+{{f:1|2}}I_CM omega^2.','Static friction in rolling can be zero and need not oppose COM motion.','Apply v=ωR only when there is no slipping.');
  add('Gravitation','Field, potential & orbital energy',['universal law','potential energy','gravitational potential'],
    'Gravitational field is force per unit mass; potential is work per unit mass. Potential is scalar and negative with zero at infinity.',
    'g=GM/r^2; V=−GM/r; U=−GMm/r.','Inside a shell the field is zero but potential is constant, not zero.','Differentiate potential radially: g_r=−dV/dr.');
  add('Gravitation','Satellites, escape speed & Kepler laws',['satellite','escape','kepler'],
    'A circular satellite is continuously falling. Escape means reaching infinity with zero residual speed; it does not depend on projectile mass.',
    'v_o=sqrt(GM/r); v_e=sqrt(2GM/R); T^2 proportional r^3.','A higher circular orbit has lower speed but greater total energy.','For circular orbit E=−GMm/(2r).');
  add('Properties of Matter','Elasticity & stress–strain',['stress','strain','elastic','mechanical properties of solids'],
    'Stress is restoring force per area and strain is fractional deformation. The slope in the linear region is an elastic modulus.',
    'Y={{f:longitudinal stress|longitudinal strain}}; energy density={{f:1|2}}×stress×strain.','Elastic limit and proportional limit are not always identical.','Modulus has pressure units; strain has no units.');
  add('Properties of Matter','Fluid pressure, buoyancy & flow',['pressure density','archimedes','bernoulli','viscosity','fluid flow'],
    'Pressure rises with depth; buoyancy equals displaced-fluid weight. Along steady ideal flow, pressure, kinetic and gravitational terms trade.',
    'P=P_0+rho gh; P+{{f:1|2}}rho v^2+rho gh=constant.','Bernoulli requires steady, incompressible, non-viscous flow along a streamline.','Narrower pipe means faster flow for incompressible steady flow.');
  add('Properties of Matter','Surface tension & capillarity',['surface tension','capillarity','excess pressure'],
    'Surface tension acts tangentially and tends to minimise surface area. Curvature creates excess pressure.',
    'ΔP=2T/r (drop); ΔP=4T/r (soap bubble); h={{f:2T cos theta|rho g r}}.','A soap bubble has two surfaces; a liquid drop has one.','Count interfaces before writing excess pressure.');
  add('Fluids','Viscosity, Stokes law & terminal speed',['stokes','viscosity','terminal'],
    'Viscous drag balances effective weight at terminal speed, so acceleration then becomes zero.',
    'F_d=6 pi eta r v; v_t={{f:2r^2(rho_s−rho_f)g|9eta}}.','Stokes law assumes slow laminar flow around a small sphere.','At terminal speed forces balance; velocity is not zero.');

  /* Oscillations, waves, thermal */
  add('Oscillations (SHM)','SHM equation, velocity & energy',['simple harmonic','shm equation','shm velocity','energy of shm','executing shm'],
    'SHM has acceleration proportional and opposite to displacement; total mechanical energy stays constant without damping.',
    'a=−omega^2 x; v=omega sqrt(A^2−x^2); E={{f:1|2}}momega^2 A^2.','Speed is maximum at mean position while acceleration magnitude is maximum at extremes.','Identify ω from the coefficient of x in acceleration.');
  add('Oscillations (SHM)','Pendulum',['pendulum'],
    'For small angular displacement a simple pendulum approximates SHM; its period is independent of bob mass.',
    'T=2pi sqrt(L/g).','The formula fails for large amplitudes and assumes a light inextensible string.','Period rises as sqrt(L) and falls as sqrt(g).');
  add('Waves & Sound','Progressive waves & superposition',['progressive wave','basic of waves','superposition','reflection'],
    'A travelling wave carries energy without net transport of matter. Superposition adds instantaneous displacements.',
    'y=A sin(kx−omega t+phi); v=omega/k=f lambda.','Particle velocity is not the same as wave speed.','The sign between kx and ωt gives propagation direction.');
  add('Waves & Sound','Standing waves, pipes & harmonics',['harmonic','pipes','standing'],
    'Standing waves form from equal opposite travelling waves. Boundary conditions decide allowed wavelengths.',
    'Open pipe: f_n=nv/(2L). Closed pipe: f_n=(2n−1)v/(4L).','A closed pipe supports only odd harmonics in the ideal model.','Mark node/antinode conditions before choosing λ.');
  add('Thermodynamics','First law and thermodynamic processes',['first law','thermodynamics process','cyclic','adiabatic','work in thermodynamic'],
    'Heat supplied becomes internal-energy increase and work done by the gas. State functions depend only on endpoints; heat and work depend on path.',
    'Q=ΔU+W; isothermal ideal gas ΔU=0; adiabatic Q=0.','Use the app’s sign convention: W is work done by the gas.','For a cycle ΔU=0, so net heat equals net work.');
  add('Thermodynamics','Kinetic theory & gas laws',['kinetic theory','gas laws'],
    'Ideal-gas pressure comes from molecular collisions; absolute temperature measures mean translational kinetic energy.',
    'PV=nRT; <K_trans>={{f:3|2}}kT; v_rms=sqrt(3RT/M).','Use kelvin, and use molar mass in kg mol^{-1} in SI.','At equal temperature all ideal gases have equal mean translational KE, not equal rms speed.');
  add('Thermodynamics','Calorimetry & phase change',['specific heat','calorimetry','change of state','heat transfer'],
    'In an isolated calorimetry setup, heat lost equals heat gained. During a phase change temperature stays constant while latent heat is exchanged.',
    'Q=mcΔT; Q=mL.','Do not use mcΔT through a phase transition.','Break a heating curve into temperature-change and phase-change segments.');
  add('Thermal Physics','Thermal expansion',['thermal expansion'],
    'Dimensions change approximately linearly with temperature for small ranges; isotropic solids have related expansion coefficients.',
    'ΔL=alpha L ΔT; beta_area≈2alpha; gamma_volume≈3alpha.','A hole in a heated plate expands as if made of the same material.','Use original dimensions for first-order expansion.');
  add('Thermal Physics','Degrees of freedom & specific heats',['degrees of freedom','rms speed','mean free path'],
    'Equipartition assigns ½kT per active quadratic degree of freedom; molecular structure sets heat capacity.',
    'U={{f:f|2}}nRT; gamma={{f:C_P|C_V}}={{f:f+2|f}}.','Vibrational modes may be frozen at ordinary temperatures.','Identify active degrees of freedom before using γ.');

  /* Electricity and magnetism */
  add('Electrostatics','Electric field, flux & Gauss law',['electric field','electric flux','gauss','electric charges','coulomb'],
    'Field is force per unit positive test charge. Gauss law links net flux through a closed surface to enclosed charge.',
    'vec(E)=vec(F)/q; oint vec(E)·dvec(A)=Q_enc/epsilon_0.','Charges outside contribute field but zero net flux through the closed surface.','Use Gauss law to find E only when symmetry makes E constant on the chosen surface.');
  add('Electrostatics','Potential, work & potential energy',['electric potential','work by electric','potential energy'],
    'Potential is scalar. Electrostatic work is path independent and equals the negative change in potential energy.',
    'V={{f:U|q}}; W_field=−ΔU=q(V_i−V_f); vec(E)=−grad V.','Zero field implies constant potential, not necessarily zero potential.','Add potentials algebraically; add fields vectorially.');
  add('Electrostatics','Electric dipole',['dipole'],
    'A dipole has equal opposite charges separated by a small distance; in a uniform field it experiences torque but no net force.',
    'vec(p)=q vec(d); tau=pE sin theta; U=−pE cos theta.','Dipole formulas at a field point assume distance much larger than separation.','Stable alignment is p parallel to E.');
  add('Capacitor','Capacitance & combinations',['capacitance','combination of capacitors','equivalent capacitance'],
    'Capacitance depends on geometry and dielectric, not on charge stored. Parallel capacitors share voltage; series capacitors share charge.',
    'C=Q/V; parallel C_eq=sum C; series {{f:1|C_eq}}=sum {{f:1|C_i}}.','Capacitor combination rules are opposite to resistor rules.','In series the smallest capacitor gets the largest voltage.');
  add('Capacitor','Dielectric, battery & capacitor energy',['dielectric','capacitor with battery','capacitor energy'],
    'A dielectric raises capacitance by polarisation. Whether Q or V stays fixed depends on whether the battery remains connected.',
    'U={{f:1|2}}CV^2={{f:Q^2|2C}}={{f:1|2}}QV.','With battery connected V is fixed; disconnected means Q is fixed. Energy can rise or fall accordingly.','State the constraint before changing dielectric or plate spacing.');
  add('Current Electricity','Current, drift & microscopic Ohm law',['current density','drift velocity','electric current'],
    'Current is charge flow rate; drift is slow directed motion superposed on thermal motion.',
    'I=nqAv_d; J=I/A=nqv_d; R=rho L/A.','Electron drift is opposite conventional current.','Doubling wire length at fixed volume also halves area, making resistance four times.');
  add('Current Electricity','Resistor networks, power & heating',['combination of resistances','series and parallel','power','heating','heater'],
    'Series resistors share current; parallel resistors share voltage. Electrical energy dissipates as heat in resistors.',
    'R_s=sum R; {{f:1|R_p}}=sum {{f:1|R}}; P=VI=I^2R={{f:V^2|R}}.','At fixed voltage lower resistance draws more power; at fixed current higher resistance does.','Write what is fixed before comparing heater power.');
  add('Current Electricity','Cells and terminal voltage',['terminal voltage','internal resistance','electric cell','battery'],
    'A real cell has internal resistance; terminal voltage falls below emf while delivering current and exceeds emf while charging.',
    'V=E−Ir (discharging); V=E+Ir (charging).','EMF is energy per charge, not a force.','At open circuit I=0, so terminal voltage equals emf.');
  add('Current Electricity','Kirchhoff, Wheatstone & meter bridge',['wheatstone','meter bridge','kirchhoff'],
    'Junction rule expresses charge conservation; loop rule expresses energy conservation. A balanced bridge has no galvanometer current.',
    'sum I_in=sum I_out; sum ΔV=0; balance P/Q=R/S.','Keep one consistent loop direction; a negative current only means the assumed direction was reversed.','In a metre bridge, resistance ratio equals the corresponding balancing-length ratio.');
  add('Current Electricity','Potentiometer',['potentiometer'],
    'A potentiometer compares emf by a null method, drawing no current from the test cell at balance.',
    'E proportional l for constant potential gradient; E_1/E_2=l_1/l_2.','Balance length must lie within the wire; increasing gradient shortens sensitivity.','Null methods avoid voltmeter loading error.');
  add('Current Electricity','Galvanometer, ammeter & voltmeter',['galvanometer','ammeter','voltmeter','conversion'],
    'A low shunt converts a galvanometer to an ammeter; a high series resistance converts it to a voltmeter.',
    'S={{f:I_g G|I−I_g}}; R_series={{f:V|I_g}}−G.','An ideal ammeter has zero resistance; an ideal voltmeter has infinite resistance.','Ammeter goes in series, voltmeter in parallel.');
  add('Magnetism','Magnetic force and charged-particle motion',['motion of charged','magnetic force'],
    'Magnetic force is perpendicular to velocity, so it changes direction but does no work.',
    'vec(F)=q vec(v)×vec(B); r={{f:mv_perp|qB}}; T={{f:2pi m|qB}}.','Use |q| for radius/period; charge sign reverses curvature.','A velocity component parallel to B produces helical motion.');
  add('Magnetism','Fields of wires, loops & coils',['biot','wire','coil centre','loop','thick wire','ampere circuital','amperes circuital'],
    'Current creates circulating magnetic field; symmetry and the right-hand rule set direction.',
    'Long wire B={{f:mu_0 I|2pi r}}; loop centre B={{f:mu_0 NI|2R}}.','The long-wire result does not apply near the end of a finite wire.','Use vector addition when several conductors contribute.');
  add('Magnetism','Magnetic dipole, torque & materials',['magnetic moment','bar magnet','susceptibility','properties of matter','oscillations of a magnet','force and torque on current carrying conductor'],
    'A current loop behaves as a magnetic dipole. Material response is described by magnetisation and susceptibility.',
    'm=NIA; tau=mB sin theta; U=−mB cos theta; B=mu_0(H+M).','Diamagnets have small negative susceptibility; paramagnets small positive susceptibility.','Stable magnetic-dipole alignment is parallel to B.');
  add('EMI','Flux, Faraday & Lenz laws',['flux','faraday','lenz','induced emf'],
    'Changing magnetic flux induces emf. Lenz law gives a direction that opposes the change in flux—not necessarily the field itself.',
    'Phi_B=int vec(B)·dvec(A); E=−N dPhi_B/dt.','A constant magnetic field can still induce emf if area or orientation changes.','State what flux change is being opposed before choosing current direction.');
  add('EMI','Motional emf & eddy currents',['motional','eddy'],
    'Charges in a moving conductor experience magnetic force, separating until an electric field balances it.',
    'E=Blv for mutually perpendicular B, l and v.','Use the component of velocity perpendicular to B and the effective rod length.','Motional emf is a Lorentz-force effect and needs no changing B.');
  add('EMI','Self and mutual inductance',['inductance','self inductance','mutual'],
    'An inductor opposes change in current and stores magnetic energy.',
    'E_L=−L dI/dt; U={{f:1|2}}LI^2; E_2=−M dI_1/dt.','An inductor opposes change, not current itself; at steady DC an ideal inductor is a short.','Current through an ideal inductor cannot jump instantaneously.');
  add('Alternating Current','AC phasors, impedance & power',['ac circuits','reactance','waveform','power in ac'],
    'R, L and C respond with different phase relations. Impedance combines resistance and net reactance.',
    'X_L=omega L; X_C={{f:1|omega C}}; Z=sqrt(R^2+(X_L−X_C)^2); P=V_rms I_rms cos phi.','Average power is not generally V_rms I_rms; include power factor.','In a capacitor current leads voltage; in an inductor current lags.');
  add('Alternating Current','LCR resonance & transformer',['resonance','transformer'],
    'At series resonance inductive and capacitive reactances cancel, current is maximum. An ideal transformer conserves power.',
    'omega_0={{f:1|sqrt(LC)}}; {{f:V_s|V_p}}={{f:N_s|N_p}}={{f:I_p|I_s}}.','A transformer requires changing flux and therefore does not operate on steady DC.','At series resonance Z=R and power factor is one.');
  add('Electromagnetic Waves','EM waves, displacement current & spectrum',['displacement','em wave','spectrum','production'],
    'Changing electric and magnetic fields sustain each other. EM waves are transverse and need no material medium.',
    'c={{f:1|sqrt(mu_0 epsilon_0)}}; E/B=c in vacuum.','Frequency stays unchanged when an EM wave enters another medium; speed and wavelength change.','Order spectrum by frequency: radio → microwave → IR → visible → UV → X → gamma.');

  /* Optics and modern physics */
  add('Ray Optics','Mirrors and reflection',['reflection','mirror'],
    'Ray diagrams and the Cartesian sign convention connect object, image and focal distances.',
    '{{f:1|f}}={{f:1|v}}+{{f:1|u}}; m=−v/u (mirror).','Apply signs to u, v and f before substitution, not after.','A plane mirror has infinite focal length and unit magnification.');
  add('Ray Optics','Lenses, power & combinations',['lens','lenses','combination'],
    'A thin lens refracts rays at both surfaces. Lens powers add for thin lenses in contact.',
    '{{f:1|f}}={{f:1|v}}−{{f:1|u}}; P=1/f(m); P_eq=sum P.','Power is in dioptres only when focal length is in metres.','A converging lens has positive power in the Cartesian convention.');
  add('Ray Optics','Refraction, TIR, prism & apparent depth',['refraction','tir','prism','critical','apparent depth'],
    'Snell law governs refraction. Total internal reflection needs travel from denser to rarer medium and incidence beyond critical angle.',
    'n_1 sin i=n_2 sin r; sin C=n_2/n_1; apparent depth≈real depth/n.','Critical angle exists only for denser-to-rarer travel.','Frequency does not change at a refracting boundary.');
  add('Ray Optics','Optical instruments',['telescope','optical instruments','experimental optics'],
    'Instruments increase angular size; objective forms the intermediate image and eyepiece acts as a magnifier.',
    'Astronomical telescope normal adjustment: |M|=f_o/f_e.','Magnifying power is angular, not simply image-height ratio.','Large objective aperture improves brightness and resolving power.');
  add('Wave Optics','Interference and YDSE',['huygens','interference','ydse','path difference','white light','energy in interference'],
    'Coherent waves superpose to redistribute intensity; energy is not destroyed at dark fringes.',
    'Δ=d sin theta≈dy/D; beta=lambda D/d; I=I_1+I_2+2sqrt(I_1I_2)cos phi.','Fringe width does not depend on fringe order; sustained interference needs coherence.','Bright: Δ=nλ; dark: Δ=(n+½)λ.');
  add('Wave Optics','Diffraction & polarisation',['diffraction','polarisation','brewster'],
    'Diffraction is significant when aperture size is comparable to wavelength. Polarisation proves transverse character.',
    'Single-slit central width≈2lambda D/a; tan i_B=n.','The diffraction central maximum is twice the width of secondary maxima.','At Brewster angle reflected and refracted rays are perpendicular.');
  add('Dual Nature','Photoelectric effect',['photoelectric','stopping','threshold'],
    'One photon transfers energy to one electron. Frequency controls maximum KE; intensity controls emission rate above threshold.',
    'K_max=hnu−phi=eV_s; nu_0=phi/h.','Below threshold frequency, increasing intensity cannot eject electrons.','Stopping potential is independent of intensity for fixed frequency.');
  add('Dual Nature','Photons and de Broglie waves',['matter waves','de broglie','photon','wave-particle','davisson'],
    'Matter and radiation show wave-particle duality; de Broglie wavelength is inversely proportional to momentum.',
    'lambda=h/p; photon E=hnu=pc; electron accelerated through V: lambda=h/sqrt(2meV).','For relativistic particles, do not use p=mv.','Davisson–Germer verified electron diffraction.');
  add('Atoms & Nuclei','Rutherford and Bohr atom',['rutherford','bohr','atomic structure','hydrogen spectrum'],
    'Rutherford established a tiny positive nucleus; Bohr quantised angular momentum and energy for hydrogen-like atoms.',
    'E_n=−13.6 Z^2/n^2 eV; r_n=a_0 n^2/Z; 1/lambda=RZ^2({{f:1|n_f^2}}−{{f:1|n_i^2}}).','Bohr formulas apply to one-electron species, not general multi-electron atoms.','Emission occurs when an electron drops to lower energy.');
  add('Atoms & Nuclei','Radioactivity & decay',['radioactive','decay chain','nucleus'],
    'Radioactive decay is random for one nucleus but exponential for a large sample.',
    'N=N_0 e^{−lambda t}; T_{1/2}=ln2/lambda; activity=lambda N.','Half-life is independent of initial amount and ordinary temperature/pressure.','After n half-lives, remaining fraction is (1/2)^n.');
  add('Atoms & Nuclei','Binding energy, fission & fusion',['binding','fission','fusion','mass-energy','nuclear properties','density'],
    'Mass defect becomes binding energy. Reactions release energy when products have greater binding energy per nucleon.',
    'E=Δmc^2; Q=(m_initial−m_final)c^2; nuclear radius R=R_0 A^{1/3}.','Compare atomic or nuclear masses consistently, accounting for electrons.','Nearly constant nuclear density follows R proportional A^{1/3}.');
  add('Semiconductors','Semiconductors and p–n diode',['semiconductor','p-n','junction','diode characteristics','ideal diode','zener'],
    'Doping creates majority carriers. Forward bias narrows the depletion region; reverse bias widens it. A Zener regulates in reverse breakdown.',
    'Ideal diode: short when forward biased, open when reverse biased.','Conventional current direction is opposite electron flow; Zener operation uses a series resistor.','Determine diode state first, then redraw the circuit.');
  add('Semiconductors','Logic gates & digital circuits',['digital','logic','truth table','expression'],
    'Boolean gates operate on 0 and 1. NAND and NOR are universal because either can build every basic gate.',
    'NOT: Y=bar(A); AND: Y=AB; OR: Y=A+B; XOR is 1 when inputs differ.','Boolean + means OR, not ordinary addition.','Write the truth table one intermediate gate at a time.');

  w.PLABTHEORY = { version: '9.97a', cards: C };
})(window);
