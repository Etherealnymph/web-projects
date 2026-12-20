using System;
using System.IO;
using System.Linq;
using System.Globalization;
using System.Collections.Generic;
using System.Security;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

// No microphone or network: request a WAV from an installed Windows voice.
// Messages are accepted only from the embedded home document by OnMessage.
internal sealed partial class Studio
{
    private sealed class VoiceMessage
    {
        public string id { get; set; }
        public string action { get; set; }
        public string voice { get; set; }
        public string text { get; set; }
        public double speed { get; set; }
    }

    private string activeVoiceId;
    private volatile bool cancelVoice;
    private static byte[] WaveBytes(byte[] pcm)
    {
        using (var output = new MemoryStream())
        using (var writer = new BinaryWriter(output))
        {
            writer.Write(Encoding.ASCII.GetBytes("RIFF"));
            writer.Write(36 + pcm.Length);
            writer.Write(Encoding.ASCII.GetBytes("WAVEfmt "));
            writer.Write(16); writer.Write((short)1); writer.Write((short)1);
            writer.Write(22050); writer.Write(44100);
            writer.Write((short)2); writer.Write((short)16);
            writer.Write(Encoding.ASCII.GetBytes("data"));
            writer.Write(pcm.Length); writer.Write(pcm);
            return output.ToArray();
        }
    }
    private object SpeakToWave(VoiceMessage m)
    {
        dynamic engine = Activator.CreateInstance(Type.GetTypeFromProgID("SAPI.SpVoice", true));
        dynamic memory = null;
        try
        {
            var choices = new List<object>();
            if (m.action != "list" && (m.action != "speak" || string.IsNullOrWhiteSpace(m.text)
                || m.text.Length > 1500 || m.speed < .6 || m.speed > 1.8)) throw new ArgumentException();
            dynamic tokens = engine.GetVoices("", "");
            for (int i = 0; i < tokens.Count; i++)
            {
                dynamic token = tokens.Item(i);
                string name = token.GetDescription(0);
                string language = token.GetAttribute("Language");
                string lang;
                try { lang = CultureInfo.GetCultureInfo(Convert.ToInt32(language.Split(';')[0], 16)).Name; }
                catch (Exception) { lang = "und"; }
                if (m.action == "list")
                {
                    // Some installations enumerate voices whose language data
                    // is unavailable. Never offer a voice that fails synthesis.
                    try
                    {
                        var probe = new VoiceMessage { id = m.id, action = "speak", speed = 1,
                            text = lang.StartsWith("zh") ? "好" : "Test", voice = name + " · 自然" };
                        SpeakToWave(probe);
                    }
                    catch (Exception) { continue; }
                }
                foreach (int pitch in new[] { 0, -4, 4 })
                {
                    string label = name + (pitch == 0 ? " · 自然" : pitch < 0 ? " · 低沉" : " · 明亮");
                    choices.Add(new {name = label, lang});
                    if (m.action != "speak" || label != m.voice) continue;
                    engine.Voice = token;
                    memory = Activator.CreateInstance(Type.GetTypeFromProgID("SAPI.SpMemoryStream", true));
                    // SAFT22kHz16BitMono. Never route synthesis to the default speakers.
                    memory.Format.Type = 22;
                    engine.AllowAudioOutputFormatChangesOnNextSet = false;
                    engine.AudioOutputStream = memory;
                    engine.Rate = (int)Math.Round(7 * Math.Log(m.speed, 2));
                    string xml = "<pitch absmiddle=\"" + pitch + "\">" + SecurityElement.Escape(m.text) + "</pitch>";
                    engine.Speak(xml, 1 | 8 | 128);
                    while (!(bool)engine.WaitUntilDone(100))
                    {
                        if (cancelVoice) { engine.Speak("", 3); throw new OperationCanceledException(); }
                    }
                    byte[] pcm = (byte[])memory.GetData();
                    if (pcm.Length < 2 || pcm.Length > 24 * 1024 * 1024) throw new IOException();
                    return new { orbit = "speech", id = m.id, wav = Convert.ToBase64String(WaveBytes(pcm)) };
                }
            }
            if (m.action != "list") throw new ArgumentException();
            return new { orbit = "speech", id = m.id, voices = choices };
        }
        finally
        {
            Marshal.FinalReleaseComObject(engine);
            if (memory != null) Marshal.FinalReleaseComObject(memory);
        }
    }

    private async void VoiceRequest(string text)
    {
        if (text.Length > 14000) return;
        var json = new JavaScriptSerializer { MaxJsonLength = 36 * 1024 * 1024, RecursionLimit = 8 };
        VoiceMessage m;
        try { m = json.Deserialize<VoiceMessage>(text); }
        catch (Exception) { return; }
        if (m == null || string.IsNullOrEmpty(m.id) || m.id.Length > 40) return;
        if (m.action == "cancel")
        {
            if (m.id == activeVoiceId) cancelVoice = true;
            return;
        }
        object result;
        if (activeVoiceId != null)
            result = new { orbit = "speech", id = m.id, error = "上一段系统配音仍在处理中，请稍后再试" };
        else
        {
            cancelVoice = false;
            activeVoiceId = m.id;
            try { result = await Task.Run(() => SpeakToWave(m)); }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine(ex.GetType().Name);
#if WINDOWS_TEST
                File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "speech-error.log"), ex.ToString());
#endif
                result = new { orbit = "speech", id = m.id, error = "系统语音合成失败，请切换音色或缩短单条旁白" };
            }
            finally { activeVoiceId = null; }
        }
        if (!IsDisposed && !view.IsDisposed && view.CoreWebView2 != null && view.CoreWebView2.Source == Home)
        {
            try { view.CoreWebView2.PostWebMessageAsJson(json.Serialize(result)); }
            catch (InvalidOperationException) { }
        }
    }
}
