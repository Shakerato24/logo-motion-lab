"""Original, nonmusical sound effects from filtered noise and short impacts. No samples."""
import numpy as np, wave
R=48000
rng=np.random.default_rng(20931)
bus=np.zeros((32*R,2),np.float64)
def texture(length,lo=110,hi=1500):
 n=round(length*R)
 x=rng.normal(size=n); f=np.fft.rfftfreq(n,1/R)
 filt=(1/np.sqrt(1+(f/hi)**6))*(1-1/(1+(f/lo)**4))
 x=np.fft.irfft(np.fft.rfft(x)*filt,n)
 return x/max(x.std(),.0001)
def place(start,x,amplitude,pan=0):
 i=round(start*R)
 if i>=len(bus):return
 if i<0:x=x[-i:];i=0
 a=x[:len(bus)-i]*amplitude
 b=np.array([np.sqrt(.5-.45*pan),np.sqrt(.5+.45*pan)])
 bus[i:i+len(a)]+=a[:,None]*b[None,:]
def woosh(t,length,volume=.022,pan=0,lo=112,hi=1060,apex=.54):
 n=round(length*R);q=np.arange(n)/n
 a=np.sin(np.pi*.5*np.where(q<apex,q/apex,(1-q)/(1-apex)))**2.6
 x=texture(length,lo,hi)+texture(length,hi*.7,hi*2.95)*.23*a
 place(t-length*apex,x*a,volume,pan)
def knock(t,v=.12,pan=0,scale=1):
 length=.205*scale;n=round(R*length);s=np.arange(n)/R/scale
 env=(1-np.exp(-s*1550))*np.exp(-s*36)
 x=np.sin(2*np.pi*(62*s+1.67*(1-np.exp(-s*96))))*.73
 x+=texture(length,230,1020)*np.exp(-s*120)*.43+texture(length,1400,5800)*np.exp(-s*260)*.21
 place(t,x*env,v,pan)
def tap(t,v,pan=0,scale=1):
 dur=.075*scale;s=np.arange(round(R*dur))/R/scale
 x=texture(dur,370/scale,1910/scale)*.6+texture(dur,2020/scale,6110/scale)*.2
 place(t,x*np.exp(-s*99)*(1-np.exp(-s*4120)),v,pan)
def flutter(t,span,n,v,scatter=.5):
 for i in range(n):
  u=rng.random();tap(t+span*u,v*(1-.45*u)*rng.uniform(.34,1.1),rng.uniform(-scatter,scatter),rng.uniform(.48,1.42))
def draw(t,d,v,pan=0):
 s=np.linspace(0,1,round(R*d));x=texture(d,1600,5800)*.24+texture(d,500,2300)*.53
 grain=np.interp(s,np.linspace(0,1,round(d*152)),rng.uniform(.2,1.,round(d*152)))
 place(t,x*grain*np.sin(np.pi*s)**1.24,v,pan)
# Overview. Short pneumatic transitions anchor the cut points.
for i in range(8):
 t=4*i;knock(t+.005,.125 if i else .17,scale=1.04);tap(t+.008,.046,.15)
 if i:woosh(t-.031,.40,.016,.1,155,1190,.69)
woosh(.35,.81,.019,-.18);flutter(.62,.61,9,.022)
woosh(1.74,1.7,.012,.23,260,1520);woosh(3.18,1.16,.023,-.08,96,880,.68);tap(3.61,.059)
# Two metallic passes with a moving, wide-band sheen.
for t,p in [(5.09,-.47),(6.62,.46)]:
 woosh(t,.88,.032,p,88,760,.51);woosh(t+.03,.59,.010,-p,1690,4550,.55);tap(t+.14,.033,p,.78)
woosh(7.4,.65,.014,0,194,1120,.79);knock(7.6,.064,scale=.66)
# Gravity. Actual first contact is 51/60 s into this shot.
woosh(8.61,.48,.023,0,115,894,.78);knock(8.85,.29,.05,1.22)
flutter(8.848,.164,16,.064);flutter(9.22,.98,43,.048,.85)
for j,t in enumerate([9.285,9.39,9.51,9.74,9.875,10.08]):knock(t,.076-j*.007,rng.uniform(-.8,.8),.52)
woosh(11.08,1.21,.028,-.02,184,1490,.74);flutter(11.19,.38,15,.036);knock(11.56,.107,scale=.78)
# Air and particles on the left, graphite on the right.
woosh(12.76,1.43,.024,-.42,176,1800);woosh(14.67,1.69,.022,-.51,142,1374,.55)
flutter(12.21,3.16,58,.010,.78)
for i in range(16):
 draw(12.42+i*.172+rng.uniform(-.013,.014),rng.uniform(.085,.20),rng.uniform(.014,.029),.49)
woosh(15.30,.6,.014,-.24,188,2120);tap(15.53,.065,.4)
# Short packets of digital static, with no full-screen flash or continuous tone.
for u,v in [(.24,.023),(1.10,.026),(1.95,.014),(2.48,.026)]:
 for j in range(4):
  d=rng.uniform(.018,.057);x=texture(d,329,4900)
  bits=np.repeat(x[::7],7)[:len(x)]
  place(16+u+j*.073,bits*np.hanning(len(x)),v,rng.uniform(-.55,.55))
for x in (16.75,17.94,19.05):woosh(x,.68,.022,.12,122,1205,.48)
# Soft mechanical flips and tiny catches on the data blades.
woosh(20.52,.84,.021,.3,89,908);woosh(21.77,1.29,.026,-.22,87,718,.46)
woosh(22.86,1.13,.021,.23,92,816);flutter(20.46,2.81,36,.018,.75)
for t in (20.49,21.27,22.73,23.42):knock(t,.059,.13,.58)
# Paper shuffles and sharp folds, then a soft close.
for j in range(6):
 tap(24.37+.075*j,.044,.36-j*.125,.87)
 draw(24.7+j*.10,.275,.014,.27)
woosh(25.85,1.18,.023,-.38,134,1050,.51);woosh(26.77,1.08,.022,.27,160,1560,.61)
for j in range(6):tap(26.68+.078*j,.033,-.5+.2*j,.75)
knock(27.47,.086,.02,.8)
woosh(28.58,1.14,.018,.26,160,1350);flutter(28.85,.81,21,.021,.75)
woosh(29.77,1.45,.011,-.41,103,971);woosh(30.99,1.53,.023,.07,108,981,.7)
flutter(31.20,.27,9,.019);tap(31.55,.062,.09);knock(31.56,.123,scale=1.15)
# Short, irregular stereo room reflections.
dry=bus.copy()
for sec,weight in [(.019,.10),(.031,.083),(.056,.062),(.083,.048),(.119,.029),(.163,.018),(.247,.011)]:
 n=round(sec*R);bus[n:]+=weight*dry[:-n,::-1]
bus=np.tanh(bus*4.6);bus*=.68/np.max(np.abs(bus))
bus[-12000:]*=np.linspace(1,0,12000)[:,None]
print('peak',np.round(20*np.log10(abs(bus).max()),2),'rms',np.round(20*np.log10(bus.std()),2),'per shot',np.round(20*np.log10(bus.reshape(8,-1).std(1)),2))
with wave.open('foley.wav','wb') as f:
 f.setparams((2,2,R,len(bus),'NONE','none'));f.writeframes(np.round(bus*32767).astype('<i2').tobytes())
