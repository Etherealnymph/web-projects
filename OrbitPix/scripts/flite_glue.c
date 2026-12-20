/* OrbitPix adapter around unmodified CMU Flite sources. No filesystem I/O.
 * The host copies mono samples before requesting the next utterance. */
#include "flite.h"
extern cst_voice *register_cmu_us_slt(const char *);
extern cst_voice *register_cmu_us_rms(const char *);
static cst_voice *voices[2] = {0};
static cst_wave *last = 0;
static char input[8192];
char *orbit_input(void) { return input; }
int orbit_say(int id, float speed) {
    if (!voices[0]) {
        flite_init();
        voices[0] = register_cmu_us_slt("");
        voices[1] = register_cmu_us_rms("");
    }
    if (last) { delete_wave(last); last = 0; }
    if (id < 0 || id > 1 || speed < 0.5 || speed > 2.0 || !voices[id]) return 0;
    flite_feat_set_float(voices[id]->features, "duration_stretch", 1.0f / speed);
    last = flite_text_to_wave(input, voices[id]);
    return last ? last->num_samples : 0;
}
int orbit_rate(void) { return last ? last->sample_rate : 0; }
short *orbit_samples(void) { return last ? last->samples : 0; }
