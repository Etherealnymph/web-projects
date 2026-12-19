"""Original, procedural stereo score. Engine level is driven by the rendered flight data."""
import json
import wave
import numpy as np
from scipy import signal

RATE=48000
def compose(work,fps):
    log=np.asarray(json.loads((work/'timing.json').read_text('utf8')),dtype=float)
    n=round(len(log)/fps*RATE)
    out=np.zeros((n,2))
    random=np.random.default_rng(3107)
    ts=np.arange(n)/RATE
    def tvec(duration):
        return np.arange(round(duration*RATE))/RATE
    def add(waveform,start,level,pan=0):
        i=int(start*RATE)
        count=min(n-i,len(waveform))
        if count<=0:return
        out[i:i+count]+=waveform[:count,None]*level*np.sqrt([.5-.43*pan,.5+.43*pan])
    def freq(note):
        return 440*2**((note-69)/12)
    def osc(hz,t,phase=0):
        return np.sin(2*np.pi*hz*t+phase)
    def smooth(x):
        a=np.clip(x,0,1)
        return a*a*(3-2*a)
    def voice(start,note,dur,level,pan=0):
        t=tvec(dur);hz=freq(note)
        env=smooth(t/.91)*smooth((dur-t)/1.7)
        for i in [-1,1]:
            source=osc(hz*(1+i*.0019),t,random.random()*5+.19*osc(.15,t))
            source+=.24*osc(hz*2.002,t)+.1*osc(hz*2.997,t,.2*osc(.37,t))
            add(source*env,start,level*.75,.6*i+.4*pan)
    def pluck(start,note,level,pan=0):
        t=tvec(3.8);hz=freq(note)
        env=(1-np.exp(-55*t))*np.exp(-1.68*t)
        y=osc(hz,t)+.41*osc(2.0017*hz,t)*np.exp(-2.3*t)+.136*osc(3.998*hz,t)*np.exp(-5*t)
        add(y*env,start,level,pan)
        add(y*env,start+.271,level*.26,-pan)
        add(y*env,start+.53,level*.12,pan*.5)
    def low_hit(start,level):
        t=tvec(2.3)
        low=np.sin(2*np.pi*(44*t+3.1*(1-np.exp(-26*t))))
        rumble=signal.sosfilt(signal.butter(3,490,fs=RATE,output='sos'),random.standard_normal(len(t)))
        add((low+rumble*2.7)*np.exp(-2.4*t)*smooth(t/.01),start,level)
    def ping(start,hz,level):
        t=tvec(.33)
        env=smooth(t/.006)*np.exp(-14*t)*smooth((.33-t)/.08)
        add((osc(hz,t)+.14*osc(hz*2,t))*env,start,level)
    # Long, overlapping suspended voicings resolve at touchdown.
    harmonies=[
        (0,6.8,[33,45,52,59,60]),(4.7,6.9,[29,41,48,55,57]),
        (9.4,5.8,[28,40,47,53,59]),(14.0,5.3,[26,38,45,50,52]),
        (18.1,5.6,[29,41,48,55,60]),(21.8,5.7,[33,45,52,59,64]),
        (25.6,5.8,[31,43,50,57,59]),(29.5,6.4,[36,43,52,55,62])]
    for start,dur,chord in harmonies:
        for j,note in enumerate(chord):
            voice(start+.043*j,note,dur,[.13,.096,.07,.059,.045][j],(j-2)*.3)
    for start,motif in [(1,[64,71,72,67]),(5,[60,67,69,76,67,64]),(8,[64,71,76,72]),
                        (18.5,[60,67,69,76,79,76]),(21.5,[64,71,72,76,71,69]),
                        (24.5,[62,67,74,76,79,74]),(27.5,[67,71,72,74,71,67,64,67])]:
        for j,note in enumerate(motif):
            pluck(start+j*(.45 if start>15 else .62),note,.088 if j%3==0 else .059,(-1)**j*.39)
    for start in [0.08,5,8,14.1,18.5,25,32.52]:
        low_hit(start,.28 if start==14.1 else .15)
    for j,note in enumerate([60,67,72,76,79,84]):
        pluck(32.47+j*.16,note,.11-j*.009,(j-3)*.23)
    for j in [11.06,11.31,12.1,21.95,22.2,23.06]:
        ping(j,587.33,.072)
    for j in [18.52,20.77,32.56]:
        ping(j,783.991,.042)
        ping(j+.12,1046.5,.035)
    # Reverse sweep, cockpit vibration and lateral jets.
    t=tvec(2.51)
    sweep=signal.chirp(t,170,t[-1],720,method='quadratic')
    add(sweep*np.sin(np.pi*t/2.51)**3,16,.035,-.2)
    power=np.interp(ts,np.arange(len(log))/fps,log[:,1])
    side=np.interp(ts,np.arange(len(log))/fps,(log[:,2]>0).astype(float))
    # Leave room for the rewind cue and remove abrupt changes at motor cut-off.
    power*=1-smooth((ts-14)/.2)*(1-smooth((ts-18.18)/.35))
    power=signal.sosfilt(signal.butter(2,12,fs=RATE,output='sos'),power)
    for i in range(2):
        noise=random.standard_normal(n)
        deep=signal.sosfilt(signal.butter(3,[31,305],fs=RATE,btype='bandpass',output='sos'),noise)
        hiss=signal.sosfilt(signal.butter(3,[280,2100],fs=RATE,btype='bandpass',output='sos'),noise)
        out[:,i]+=(deep*.86+hiss*.083)*power+side*.034*hiss
    out*=smooth(ts/.35)[:,None]*smooth((36-ts)/1.64)[:,None]
    out=np.tanh(out*1.36)
    data=np.round(out*(.8/max(1e-3,np.max(np.abs(out))))*32767).astype('<i2')
    with wave.open(str(work/'score.wav'),'wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(data.tobytes())
