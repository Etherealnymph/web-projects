'use strict';
Object.assign(SB,(()=>{
  const {T,V,R,TAU}=SB,{sin}=Math;
  function layers(scene,low){
    const rng=R(919),seeds=[];
    for(let i=0;i<(low?520:1260);i++)seeds.push(44*rng()-22,26*rng()-13,44*rng()-22);
    const dots=new T.BufferGeometry();dots.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
    const mat=new T.ShaderMaterial({depthWrite:false,blending:T.AdditiveBlending,transparent:true,
      uniforms:{offset:{value:new V()},time:{value:0},density:{value:1}},
      vertexShader:`uniform vec3 offset;uniform float time,density;varying vec4 color;
      void main(){
        vec3 dim=vec3(44.,26.,44.);
        vec3 p=mod(position+dim*.5-offset+vec3(.76*sin(time*.56+position.z)+time*.14,time*.27,.54*cos(time*.42+position.x)),dim)-dim*.5;
        float life=.57+.42*sin(2.2*time+position.z*21.);
        float d=length(p);
        color=vec4(mix(vec3(.34,.89,1.),vec3(1.,.64,.18),.5+.5*sin(position.x*39.)),life*(1.-smoothstep(8.,21.,d)));
        vec4 mv=viewMatrix*vec4(p+cameraPosition,1.);
        gl_Position=projectionMatrix*mv;gl_PointSize=clamp(density*72./d,1.,22.);
      }`,
      fragmentShader:`varying vec4 color;void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(color.rgb,color.a*(exp(-r*r*9.)*.29+exp(-r*r*68.)));
      }`});
    const star=new T.Points(dots,mat);star.frustumCulled=false;scene.add(star);
    return (pos,base,t,pixel)=>{
      mat.uniforms.offset.value.set(pos.x%44,pos.y%26,pos.z%44);mat.uniforms.time.value=t;mat.uniforms.density.value=pixel;
    };
  }
  return {layers};
})());