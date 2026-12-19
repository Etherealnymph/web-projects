.class public abstract Lcom/etherealnymph/courseflow/RichText;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final ALIGN:Ljava/util/regex/Pattern;

.field private static final FILE:Ljava/util/regex/Pattern;

.field private static final IMAGE:Ljava/util/regex/Pattern;

.field private static player:Landroid/media/MediaPlayer;


# direct methods
.method public static synthetic $r8$lambda$-jBtFA9qN4ghRX80QvMNw78m31U(Landroid/media/MediaPlayer;)V
    .registers 2

    .line 273
    invoke-virtual {p0}, Landroid/media/MediaPlayer;->release()V

    .line 274
    sget-object v0, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    if-ne v0, p0, :cond_a

    const/4 p0, 0x0

    sput-object p0, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    :cond_a
    return-void
.end method

.method public static $r8$lambda$fbDYH5jozo66EH60gNjZnmdDuOE(Lcom/etherealnymph/courseflow/Store$Attachment;Landroid/app/Activity;)V
    .registers 5

    .line 255
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v1, "audio"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_4e

    const-string v0, "\u6b63\u5728\u64ad\u653e\uff1a"

    .line 263
    :try_start_c
    sget-object v1, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    if-eqz v1, :cond_16

    .line 264
    invoke-virtual {v1}, Landroid/media/MediaPlayer;->release()V

    const/4 v1, 0x0

    .line 265
    sput-object v1, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    .line 267
    :cond_16
    new-instance v1, Landroid/media/MediaPlayer;

    invoke-direct {v1}, Landroid/media/MediaPlayer;-><init>()V

    sput-object v1, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    .line 268
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    invoke-virtual {v1, v2}, Landroid/media/MediaPlayer;->setDataSource(Ljava/lang/String;)V

    .line 269
    sget-object v1, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v1}, Landroid/media/MediaPlayer;->prepare()V

    .line 270
    sget-object v1, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v1}, Landroid/media/MediaPlayer;->start()V

    .line 271
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-static {p1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 272
    sget-object p0, Lcom/etherealnymph/courseflow/RichText;->player:Landroid/media/MediaPlayer;

    new-instance v0, Lcom/etherealnymph/courseflow/RichText$$ExternalSyntheticLambda0;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/RichText$$ExternalSyntheticLambda0;-><init>()V

    invoke-virtual {p0, v0}, Landroid/media/MediaPlayer;->setOnCompletionListener(Landroid/media/MediaPlayer$OnCompletionListener;)V
    :try_end_47
    .catch Ljava/lang/Exception; {:try_start_c .. :try_end_47} :catch_48

    goto :goto_7d

    :catch_48
    const-string p0, "\u65e0\u6cd5\u64ad\u653e\u8fd9\u6bb5\u5f55\u97f3"

    .line 277
    invoke-static {p1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_7d

    .line 83
    :cond_4e
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_57

    goto :goto_7d

    .line 85
    :cond_57
    :try_start_57
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 86
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    invoke-virtual {v0, v1, p0}, Landroid/content/Intent;->setDataAndType(Landroid/net/Uri;Ljava/lang/String;)Landroid/content/Intent;

    const p0, 0x10000001

    .line 87
    invoke-virtual {v0, p0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 88
    invoke-virtual {p1, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_72
    .catch Ljava/lang/Exception; {:try_start_57 .. :try_end_72} :catch_73

    goto :goto_7d

    :catch_73
    const-string p0, "\u6ca1\u6709\u53ef\u4ee5\u6253\u5f00\u8fd9\u4e2a\u6587\u4ef6\u7684\u5e94\u7528"

    const/4 v0, 0x0

    .line 90
    invoke-static {p1, p0, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    :goto_7d
    return-void
.end method

.method static constructor <clinit>()V
    .registers 1

    const-string v0, "!\\[([^\\]]*)\\]\\(attachment:([^)]+)\\)"

    .line 36
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichText;->IMAGE:Ljava/util/regex/Pattern;

    const-string v0, "\\[([^\\]]*)\\]\\(attachment:([^)]+)\\)"

    .line 37
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichText;->FILE:Ljava/util/regex/Pattern;

    const-string v0, "^\\{:\\s*(left|center|right)\\s*\\}\\s*"

    .line 38
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichText;->ALIGN:Ljava/util/regex/Pattern;

    return-void
.end method

.method private static applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V
    .registers 8

    const/4 v0, 0x0

    .line 300
    :goto_1
    invoke-virtual {p0}, Landroid/text/SpannableStringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1, p1, v0}, Ljava/lang/String;->indexOf(Ljava/lang/String;I)I

    move-result v0

    if-gez v0, :cond_c

    goto :goto_1b

    .line 302
    :cond_c
    invoke-virtual {p0}, Landroid/text/SpannableStringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v2

    add-int/2addr v2, v0

    invoke-virtual {v1, p1, v2}, Ljava/lang/String;->indexOf(Ljava/lang/String;I)I

    move-result v1

    if-gez v1, :cond_1c

    :goto_1b
    return-void

    .line 304
    :cond_1c
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v2

    add-int/2addr v2, v0

    invoke-virtual {p0, v2, v1}, Landroid/text/SpannableStringBuilder;->subSequence(II)Ljava/lang/CharSequence;

    move-result-object v2

    invoke-interface {v2}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;

    move-result-object v2

    .line 305
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v3

    add-int/2addr v3, v1

    invoke-virtual {p0, v0, v3, v2}, Landroid/text/SpannableStringBuilder;->replace(IILjava/lang/CharSequence;)Landroid/text/SpannableStringBuilder;

    .line 306
    iget v1, p2, Lcom/etherealnymph/courseflow/RichText$1;->$r8$classId:I

    packed-switch v1, :pswitch_data_6a

    goto :goto_53

    .line 155
    :pswitch_37
    new-instance v1, Landroid/text/style/BackgroundColorSpan;

    const v3, 0x33f2c94c

    invoke-direct {v1, v3}, Landroid/text/style/BackgroundColorSpan;-><init>(I)V

    goto :goto_59

    .line 150
    :pswitch_40
    new-instance v1, Landroid/text/style/StrikethroughSpan;

    invoke-direct {v1}, Landroid/text/style/StrikethroughSpan;-><init>()V

    goto :goto_59

    .line 145
    :pswitch_46
    new-instance v1, Landroid/text/style/UnderlineSpan;

    invoke-direct {v1}, Landroid/text/style/UnderlineSpan;-><init>()V

    goto :goto_59

    .line 140
    :pswitch_4c
    new-instance v1, Landroid/text/style/StyleSpan;

    const/4 v3, 0x1

    invoke-direct {v1, v3}, Landroid/text/style/StyleSpan;-><init>(I)V

    goto :goto_59

    .line 160
    :goto_53
    new-instance v1, Landroid/text/style/StyleSpan;

    const/4 v3, 0x2

    invoke-direct {v1, v3}, Landroid/text/style/StyleSpan;-><init>(I)V

    .line 306
    :goto_59
    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v3

    add-int/2addr v3, v0

    const/16 v4, 0x21

    invoke-virtual {p0, v1, v0, v3, v4}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    .line 308
    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v1

    add-int/2addr v0, v1

    goto :goto_1

    nop

    :pswitch_data_6a
    .packed-switch 0x0
        :pswitch_4c
        :pswitch_46
        :pswitch_40
        :pswitch_37
    .end packed-switch
.end method

.method private static applyTag(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Z)V
    .registers 14

    .line 313
    invoke-static {p1}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object p1

    const/4 v0, 0x0

    move v1, v0

    .line 316
    :goto_6
    invoke-virtual {p0}, Landroid/text/SpannableStringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {p1, v2}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v2

    .line 317
    invoke-virtual {p0}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v3

    invoke-virtual {v2, v1, v3}, Ljava/util/regex/Matcher;->region(II)Ljava/util/regex/Matcher;

    .line 318
    invoke-virtual {v2}, Ljava/util/regex/Matcher;->find()Z

    move-result v1

    if-nez v1, :cond_1c

    return-void

    :cond_1c
    const/4 v1, 0x1

    .line 319
    invoke-virtual {v2, v1}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v3

    const/4 v4, 0x2

    .line 320
    invoke-virtual {v2, v4}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v5

    .line 321
    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v6

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->end()I

    move-result v7

    invoke-virtual {p0, v6, v7, v5}, Landroid/text/SpannableStringBuilder;->replace(IILjava/lang/CharSequence;)Landroid/text/SpannableStringBuilder;

    const/16 v6, 0x21

    if-eqz p2, :cond_cb

    const-string v7, "#"

    .line 340
    invoke-virtual {v3}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-virtual {v8}, Ljava/lang/String;->hashCode()I

    move-result v9

    const/4 v10, -0x1

    sparse-switch v9, :sswitch_data_102

    :goto_46
    move v1, v10

    goto :goto_87

    :sswitch_48
    const-string v1, "green"

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_51

    goto :goto_46

    :cond_51
    const/4 v1, 0x5

    goto :goto_87

    :sswitch_53
    const-string v1, "gray"

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_5c

    goto :goto_46

    :cond_5c
    const/4 v1, 0x4

    goto :goto_87

    :sswitch_5e
    const-string v1, "blue"

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_67

    goto :goto_46

    :cond_67
    const/4 v1, 0x3

    goto :goto_87

    :sswitch_69
    const-string v1, "red"

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_72

    goto :goto_46

    :cond_72
    move v1, v4

    goto :goto_87

    :sswitch_74
    const-string v4, "purple"

    invoke-virtual {v8, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_87

    goto :goto_46

    :sswitch_7d
    const-string v1, "orange"

    invoke-virtual {v8, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_86

    goto :goto_46

    :cond_86
    move v1, v0

    :cond_87
    :goto_87
    packed-switch v1, :pswitch_data_11c

    .line 355
    :try_start_8a
    invoke-virtual {v3, v7}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_91

    goto :goto_95

    :cond_91
    invoke-virtual {v7, v3}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    :goto_95
    invoke-static {v3}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v1
    :try_end_99
    .catch Ljava/lang/Exception; {:try_start_8a .. :try_end_99} :catch_9a

    goto :goto_b5

    :catch_9a
    const v1, -0xcccccd

    goto :goto_b5

    :pswitch_9e
    const v1, -0xd174a9

    goto :goto_b5

    :pswitch_a2
    const v1, -0x847a80

    goto :goto_b5

    :pswitch_a6
    const v1, -0xc48d3c

    goto :goto_b5

    :pswitch_aa
    const v1, -0x26b5b6

    goto :goto_b5

    :pswitch_ae
    const v1, -0x85a54b

    goto :goto_b5

    :pswitch_b2
    const v1, -0x1f85d3

    .line 324
    :goto_b5
    new-instance v3, Landroid/text/style/ForegroundColorSpan;

    invoke-direct {v3, v1}, Landroid/text/style/ForegroundColorSpan;-><init>(I)V

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v1

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v4

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v7

    add-int/2addr v7, v4

    invoke-virtual {p0, v3, v1, v7, v6}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    goto :goto_f6

    .line 329
    :cond_cb
    :try_start_cb
    invoke-static {v3}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v1

    int-to-float v1, v1

    const/high16 v3, 0x41600000    # 14.0f

    div-float/2addr v1, v3

    const v3, 0x400ccccd    # 2.2f

    .line 328
    invoke-static {v3, v1}, Ljava/lang/Math;->min(FF)F

    move-result v1

    const v3, 0x3f19999a    # 0.6f

    invoke-static {v3, v1}, Ljava/lang/Math;->max(FF)F

    move-result v1

    .line 330
    new-instance v3, Landroid/text/style/RelativeSizeSpan;

    invoke-direct {v3, v1}, Landroid/text/style/RelativeSizeSpan;-><init>(F)V

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v1

    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v4

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v7

    add-int/2addr v4, v7

    invoke-virtual {p0, v3, v1, v4, v6}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V
    :try_end_f6
    .catch Ljava/lang/Exception; {:try_start_cb .. :try_end_f6} :catch_f6

    .line 335
    :catch_f6
    :goto_f6
    invoke-virtual {v2}, Ljava/util/regex/Matcher;->start()I

    move-result v1

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v2

    add-int/2addr v1, v2

    goto/16 :goto_6

    nop

    :sswitch_data_102
    .sparse-switch
        -0x3c21d9d2 -> :sswitch_7d
        -0x3a3af844 -> :sswitch_74
        0x1b891 -> :sswitch_69
        0x2e305a -> :sswitch_5e
        0x308a63 -> :sswitch_53
        0x5e0cf03 -> :sswitch_48
    .end sparse-switch

    :pswitch_data_11c
    .packed-switch 0x0
        :pswitch_b2
        :pswitch_ae
        :pswitch_aa
        :pswitch_a6
        :pswitch_a2
        :pswitch_9e
    .end packed-switch
.end method

.method private static find(Ljava/util/List;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;
    .registers 5

    const/4 v0, 0x0

    if-nez p0, :cond_4

    return-object v0

    .line 283
    :cond_4
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_8
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1d

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    invoke-virtual {v2, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_8

    return-object v1

    :cond_1d
    return-object v0
.end method

.method public static inline(Ljava/lang/String;Z)Landroid/text/SpannableStringBuilder;
    .registers 6

    .line 136
    new-instance v0, Landroid/text/SpannableStringBuilder;

    if-nez p0, :cond_6

    const-string p0, ""

    :cond_6
    invoke-direct {v0, p0}, Landroid/text/SpannableStringBuilder;-><init>(Ljava/lang/CharSequence;)V

    const/4 p0, 0x1

    const/4 v1, 0x0

    if-eqz p1, :cond_1b

    .line 137
    new-instance p1, Landroid/text/style/StyleSpan;

    invoke-direct {p1, p0}, Landroid/text/style/StyleSpan;-><init>(I)V

    invoke-virtual {v0}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v2

    const/16 v3, 0x21

    invoke-virtual {v0, p1, v1, v2, v3}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    .line 138
    :cond_1b
    new-instance p1, Lcom/etherealnymph/courseflow/RichText$1;

    invoke-direct {p1, v1}, Lcom/etherealnymph/courseflow/RichText$1;-><init>(I)V

    const-string v2, "**"

    invoke-static {v0, v2, p1}, Lcom/etherealnymph/courseflow/RichText;->applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V

    .line 143
    new-instance p1, Lcom/etherealnymph/courseflow/RichText$1;

    invoke-direct {p1, p0}, Lcom/etherealnymph/courseflow/RichText$1;-><init>(I)V

    const-string v2, "__"

    invoke-static {v0, v2, p1}, Lcom/etherealnymph/courseflow/RichText;->applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V

    .line 148
    new-instance p1, Lcom/etherealnymph/courseflow/RichText$1;

    const/4 v2, 0x2

    invoke-direct {p1, v2}, Lcom/etherealnymph/courseflow/RichText$1;-><init>(I)V

    const-string v2, "~~"

    invoke-static {v0, v2, p1}, Lcom/etherealnymph/courseflow/RichText;->applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V

    .line 153
    new-instance p1, Lcom/etherealnymph/courseflow/RichText$1;

    const/4 v2, 0x3

    invoke-direct {p1, v2}, Lcom/etherealnymph/courseflow/RichText$1;-><init>(I)V

    const-string v2, "=="

    invoke-static {v0, v2, p1}, Lcom/etherealnymph/courseflow/RichText;->applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V

    .line 158
    new-instance p1, Lcom/etherealnymph/courseflow/RichText$1;

    const/4 v2, 0x4

    invoke-direct {p1, v2}, Lcom/etherealnymph/courseflow/RichText$1;-><init>(I)V

    const-string v2, "*"

    invoke-static {v0, v2, p1}, Lcom/etherealnymph/courseflow/RichText;->applyPair(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Lcom/etherealnymph/courseflow/RichText$1;)V

    const-string p1, "\\[color=([a-zA-Z#0-9]+)\\](.*?)\\[/color\\]"

    .line 163
    invoke-static {v0, p1, p0}, Lcom/etherealnymph/courseflow/RichText;->applyTag(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Z)V

    const-string p0, "\\[size=(\\d+)\\](.*?)\\[/size\\]"

    .line 164
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/RichText;->applyTag(Landroid/text/SpannableStringBuilder;Ljava/lang/String;Z)V

    return-object v0
.end method

.method public static render(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Ljava/util/List;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;
    .registers 20

    move-object/from16 v0, p0

    move-object/from16 v1, p2

    move-object/from16 v2, p3

    .line 45
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    if-nez p1, :cond_f

    const-string v4, ""

    goto :goto_11

    :cond_f
    move-object/from16 v4, p1

    :goto_11
    const-string v5, "\r\n"

    const-string v6, "\n"

    .line 47
    invoke-virtual {v4, v5, v6}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v4

    const/4 v5, -0x1

    invoke-virtual {v4, v6, v5}, Ljava/lang/String;->split(Ljava/lang/String;I)[Ljava/lang/String;

    move-result-object v4

    const/4 v7, 0x0

    move v8, v7

    .line 49
    :goto_20
    array-length v9, v4

    const/high16 v10, 0x41400000    # 12.0f

    if-ge v8, v9, :cond_318

    .line 50
    aget-object v9, v4, v8

    .line 51
    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11

    const-string v12, "|"

    invoke-virtual {v11, v12}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v11

    const/high16 v13, 0x41300000    # 11.0f

    if-eqz v11, :cond_7e

    move v9, v8

    .line 53
    :goto_36
    array-length v10, v4

    if-ge v9, v10, :cond_48

    aget-object v10, v4, v9

    invoke-virtual {v10}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v10, v12}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_48

    add-int/lit8 v9, v9, 0x1

    goto :goto_36

    .line 288
    :cond_48
    :try_start_48
    new-instance v10, Ljava/util/ArrayList;

    invoke-direct {v10}, Ljava/util/ArrayList;-><init>()V

    move v11, v8

    :goto_4e
    if-ge v11, v9, :cond_58

    .line 289
    aget-object v12, v4, v11

    invoke-virtual {v10, v12}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v11, v11, 0x1

    goto :goto_4e

    .line 55
    :cond_58
    invoke-static {v0, v10, v2}, Lcom/etherealnymph/courseflow/RichText;->table(Lcom/etherealnymph/courseflow/MainActivity;Ljava/util/ArrayList;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/GridLayout;

    move-result-object v10

    invoke-virtual {v3, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V
    :try_end_5f
    .catch Ljava/lang/Exception; {:try_start_48 .. :try_end_5f} :catch_60

    goto :goto_7c

    .line 288
    :catch_60
    new-instance v10, Ljava/util/ArrayList;

    invoke-direct {v10}, Ljava/util/ArrayList;-><init>()V

    :goto_65
    if-ge v8, v9, :cond_6f

    .line 289
    aget-object v11, v4, v8

    invoke-virtual {v10, v11}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v8, v8, 0x1

    goto :goto_65

    .line 57
    :cond_6f
    invoke-static {v6, v10}, Ljava/lang/String;->join(Ljava/lang/CharSequence;Ljava/lang/Iterable;)Ljava/lang/String;

    move-result-object v8

    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v0, v8, v10, v13, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v8

    invoke-virtual {v3, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :goto_7c
    move v8, v9

    goto :goto_20

    .line 63
    :cond_7e
    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11

    invoke-virtual {v11}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    const/4 v12, 0x3

    if-eqz v11, :cond_92

    .line 64
    invoke-static {v0, v12}, Lcom/etherealnymph/courseflow/Ui;->spacer(Lcom/etherealnymph/courseflow/MainActivity;I)Landroid/view/View;

    move-result-object v9

    invoke-virtual {v3, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_11e

    .line 68
    :cond_92
    sget-object v11, Lcom/etherealnymph/courseflow/RichText;->IMAGE:Ljava/util/regex/Pattern;

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v14

    invoke-virtual {v11, v14}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v11

    .line 69
    invoke-virtual {v11}, Ljava/util/regex/Matcher;->matches()Z

    move-result v14

    const/high16 v12, 0x41200000    # 10.0f

    const/4 v13, -0x2

    const/4 v15, 0x1

    const/4 v5, 0x2

    if-eqz v14, :cond_123

    .line 70
    invoke-virtual {v11, v5}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v5

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/RichText;->find(Ljava/util/List;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v5

    if-eqz v5, :cond_111

    .line 217
    iget-object v9, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const/16 v11, 0x1a4

    const/16 v14, 0x3e8

    invoke-static {v14, v11, v9}, Lcom/etherealnymph/courseflow/Pickers;->decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;

    move-result-object v9

    if-nez v9, :cond_c6

    const-string v5, "\u56fe\u7247\u65e0\u6cd5\u8bfb\u53d6"

    .line 218
    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v0, v5, v9, v10, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v5

    goto :goto_10d

    .line 219
    :cond_c6
    new-instance v10, Landroid/widget/ImageView;

    invoke-direct {v10, v0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 220
    invoke-virtual {v10, v9}, Landroid/widget/ImageView;->setImageBitmap(Landroid/graphics/Bitmap;)V

    .line 221
    invoke-virtual {v10, v15}, Landroid/widget/ImageView;->setAdjustViewBounds(Z)V

    .line 222
    sget-object v9, Landroid/widget/ImageView$ScaleType;->FIT_CENTER:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {v10, v9}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    .line 223
    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {v0, v9, v12}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    invoke-virtual {v10, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v9, 0x40000000    # 2.0f

    .line 224
    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v10, v11, v12, v14, v9}, Landroid/view/View;->setPadding(IIII)V

    .line 225
    iget-object v9, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    invoke-virtual {v10, v9}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 226
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v11, -0x1

    invoke-direct {v9, v11, v13}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v10, v9}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 228
    new-instance v9, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v11, 0xb

    invoke-direct {v9, v0, v2, v5, v11}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v10, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    move-object v5, v10

    .line 71
    :goto_10d
    invoke-virtual {v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_11e

    .line 72
    :cond_111
    iget v5, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v9, "\u56fe\u7247\u5df2\u4e22\u5931"

    const/high16 v10, 0x41300000    # 11.0f

    invoke-static {v0, v9, v5, v10, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v5

    invoke-virtual {v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :goto_11e
    add-int/lit8 v8, v8, 0x1

    const/4 v5, -0x1

    goto/16 :goto_20

    .line 76
    :cond_123
    sget-object v11, Lcom/etherealnymph/courseflow/RichText;->FILE:Ljava/util/regex/Pattern;

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v14

    invoke-virtual {v11, v14}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v11

    .line 77
    invoke-virtual {v11}, Ljava/util/regex/Matcher;->matches()Z

    move-result v14

    const/high16 v13, 0x3f800000    # 1.0f

    const/high16 v12, 0x41100000    # 9.0f

    if-eqz v14, :cond_1e1

    .line 78
    invoke-virtual {v11, v5}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v5

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/RichText;->find(Ljava/util/List;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v5

    if-eqz v5, :cond_1d2

    .line 241
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v9

    .line 242
    iget v11, v2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v14, v2, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-static {v0, v11, v14, v13, v10}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v11

    invoke-virtual {v9, v11}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v11, 0x41300000    # 11.0f

    .line 243
    invoke-static {v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v0, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v0, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v9, v14, v13, v11, v10}, Landroid/view/View;->setPadding(IIII)V

    .line 244
    iget-object v10, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v11, "audio"

    invoke-virtual {v11, v10}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v10

    if-eqz v10, :cond_173

    const v10, 0x7f030013

    goto :goto_176

    :cond_173
    const v10, 0x7f03000f

    :goto_176
    const/16 v11, 0x13

    iget v13, v2, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v0, v10, v11, v13}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v10

    invoke-virtual {v9, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 246
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v10

    .line 247
    invoke-static {v0, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v10, v11, v7, v7, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 248
    iget-object v11, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    invoke-virtual {v11}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    if-eqz v11, :cond_199

    invoke-static {v5}, Lcom/etherealnymph/courseflow/Pickers;->typeLabel(Lcom/etherealnymph/courseflow/Store$Attachment;)Ljava/lang/String;

    move-result-object v11

    goto :goto_19b

    :cond_199
    iget-object v11, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    :goto_19b
    iget v12, v2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/high16 v13, 0x41400000    # 12.0f

    invoke-static {v0, v11, v13, v12, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v11

    invoke-virtual {v10, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 250
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Pickers;->typeLabel(Lcom/etherealnymph/courseflow/Store$Attachment;)Ljava/lang/String;

    move-result-object v11

    iget v12, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v13, 0x41200000    # 10.0f

    invoke-static {v0, v11, v13, v12, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v11

    invoke-virtual {v10, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 251
    new-instance v11, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x3f800000    # 1.0f

    const/4 v13, -0x2

    invoke-direct {v11, v7, v13, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v10, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 253
    invoke-virtual {v9, v15}, Landroid/view/View;->setClickable(Z)V

    .line 254
    new-instance v10, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v11, 0xc

    invoke-direct {v10, v5, v0, v11}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v9, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 79
    invoke-virtual {v3, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_11e

    .line 80
    :cond_1d2
    iget v5, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v9, "\u9644\u4ef6\u5df2\u4e22\u5931"

    const/high16 v10, 0x41300000    # 11.0f

    invoke-static {v0, v9, v5, v10, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v5

    invoke-virtual {v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_11e

    :cond_1e1
    const/16 v11, 0xc

    .line 85
    sget-object v10, Lcom/etherealnymph/courseflow/RichText;->ALIGN:Ljava/util/regex/Pattern;

    invoke-virtual {v10, v9}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v10

    .line 86
    invoke-virtual {v10}, Ljava/util/regex/Matcher;->find()Z

    move-result v13

    if-eqz v13, :cond_1fc

    .line 87
    invoke-virtual {v10, v15}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v13

    .line 88
    invoke-virtual {v10}, Ljava/util/regex/Matcher;->end()I

    move-result v10

    invoke-virtual {v9, v10}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v9

    goto :goto_1fe

    :cond_1fc
    const-string v13, "left"

    :goto_1fe
    const-string v10, "### "

    .line 93
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_20f

    const/4 v5, 0x4

    .line 94
    invoke-virtual {v9, v5}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    const/16 v9, 0xd

    goto/16 :goto_2e0

    :cond_20f
    const-string v10, "## "

    .line 97
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_220

    const/4 v10, 0x3

    .line 98
    invoke-virtual {v9, v10}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    const/16 v9, 0xf

    goto/16 :goto_2e0

    :cond_220
    const-string v10, "# "

    .line 101
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_230

    .line 102
    invoke-virtual {v9, v5}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    const/16 v9, 0x12

    goto/16 :goto_2e0

    :cond_230
    const-string v10, "> "

    .line 105
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_283

    .line 106
    invoke-virtual {v9, v5}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    .line 108
    new-instance v9, Ljava/lang/StringBuilder;

    const-string v10, "\u258f "

    invoke-direct {v9, v10}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/16 v10, 0xb

    int-to-float v10, v10

    invoke-static {v0, v5, v9, v10, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v9, 0x41200000    # 10.0f

    .line 109
    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    const/high16 v11, 0x40e00000    # 7.0f

    invoke-static {v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v5, v10, v13, v9, v11}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 110
    iget v9, v2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v11, 0x3f800000    # 1.0f

    invoke-static {v0, v9, v10, v11, v12}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    invoke-virtual {v5, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 111
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v10, -0x2

    const/4 v11, -0x1

    invoke-direct {v9, v11, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto/16 :goto_11e

    :cond_283
    const-string v10, "- [x] "

    .line 115
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    const/4 v12, 0x6

    if-nez v10, :cond_2cb

    const-string v10, "- [X] "

    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_295

    goto :goto_2cb

    :cond_295
    const-string v10, "- [ ] "

    .line 117
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_2b0

    .line 118
    invoke-virtual {v9, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    new-instance v9, Ljava/lang/StringBuilder;

    const-string v10, "\u2610 "

    invoke-direct {v9, v10}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    goto :goto_2dd

    :cond_2b0
    const-string v10, "- "

    .line 119
    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v10

    if-eqz v10, :cond_2dd

    .line 120
    invoke-virtual {v9, v5}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    new-instance v9, Ljava/lang/StringBuilder;

    const-string v10, "\u2022 "

    invoke-direct {v9, v10}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    goto :goto_2dd

    .line 116
    :cond_2cb
    :goto_2cb
    invoke-virtual {v9, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v5

    new-instance v9, Ljava/lang/StringBuilder;

    const-string v10, "\u2611 "

    invoke-direct {v9, v10}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    :cond_2dd
    :goto_2dd
    move v15, v7

    move-object v5, v9

    move v9, v11

    :goto_2e0
    if-eqz v15, :cond_2e5

    .line 122
    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    goto :goto_2e7

    :cond_2e5
    iget v10, v2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_2e7
    int-to-float v9, v9

    invoke-static {v0, v5, v10, v9, v15}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v5

    const-string v9, "center"

    .line 123
    invoke-virtual {v9, v13}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v9

    if-eqz v9, :cond_2f7

    const/16 v9, 0x11

    goto :goto_306

    :cond_2f7
    const-string v9, "right"

    .line 124
    invoke-virtual {v9, v13}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v9

    if-eqz v9, :cond_303

    const v9, 0x800005

    goto :goto_306

    :cond_303
    const v9, 0x800003

    .line 123
    :goto_306
    invoke-virtual {v5, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 125
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v10, -0x2

    const/4 v11, -0x1

    invoke-direct {v9, v11, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v8, v8, 0x1

    move v5, v11

    goto/16 :goto_20

    .line 129
    :cond_318
    invoke-virtual {v3}, Landroid/view/ViewGroup;->getChildCount()I

    move-result v1

    if-nez v1, :cond_32b

    const-string v1, "\uff08\u7a7a\uff09"

    .line 130
    iget v2, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v4, 0x41400000    # 12.0f

    invoke-static {v0, v1, v2, v4, v7}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v0

    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_32b
    return-object v3
.end method

.method private static table(Lcom/etherealnymph/courseflow/MainActivity;Ljava/util/ArrayList;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/GridLayout;
    .registers 16

    .line 185
    new-instance v0, Landroid/widget/GridLayout;

    invoke-direct {v0, p0}, Landroid/widget/GridLayout;-><init>(Landroid/content/Context;)V

    .line 187
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    .line 188
    invoke-virtual {p1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p1

    const/4 v2, 0x1

    move v3, v2

    :goto_10
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    const/4 v5, 0x0

    if-eqz v4, :cond_55

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Ljava/lang/String;

    .line 189
    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    const-string v6, "\\|?\\s*[-: ]+\\s*(\\|\\s*[-: ]+\\s*)+\\|?"

    .line 190
    invoke-virtual {v4, v6}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_2a

    goto :goto_10

    :cond_2a
    const-string v6, "|"

    .line 191
    invoke-virtual {v4, v6}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v7

    if-eqz v7, :cond_36

    invoke-virtual {v4, v2}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v4

    .line 192
    :cond_36
    invoke-virtual {v4, v6}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_45

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v6

    sub-int/2addr v6, v2

    invoke-virtual {v4, v5, v6}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v4

    :cond_45
    const-string v5, "\\|"

    const/4 v6, -0x1

    .line 193
    invoke-virtual {v4, v5, v6}, Ljava/lang/String;->split(Ljava/lang/String;I)[Ljava/lang/String;

    move-result-object v4

    .line 194
    array-length v5, v4

    invoke-static {v3, v5}, Ljava/lang/Math;->max(II)I

    move-result v3

    .line 195
    invoke-virtual {v1, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_10

    .line 197
    :cond_55
    invoke-virtual {v0, v3}, Landroid/widget/GridLayout;->setColumnCount(I)V

    move p1, v5

    .line 198
    :goto_59
    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v4

    if-ge p1, v4, :cond_dd

    .line 199
    invoke-virtual {v1, p1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, [Ljava/lang/String;

    move v6, v5

    :goto_66
    if-ge v6, v3, :cond_d9

    .line 201
    array-length v7, v4

    if-ge v6, v7, :cond_72

    aget-object v7, v4, v6

    invoke-virtual {v7}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v7

    goto :goto_74

    :cond_72
    const-string v7, ""

    :goto_74
    if-nez p1, :cond_79

    .line 202
    iget v8, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    goto :goto_7b

    :cond_79
    iget v8, p2, Lcom/etherealnymph/courseflow/Palette;->sub:I

    :goto_7b
    if-nez p1, :cond_7f

    move v9, v2

    goto :goto_80

    :cond_7f
    move v9, v5

    :goto_80
    const/high16 v10, 0x41280000    # 10.5f

    .line 201
    invoke-static {p0, v7, v8, v10, v9}, Lcom/etherealnymph/courseflow/RichText;->text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;

    move-result-object v7

    const/high16 v8, 0x40e00000    # 7.0f

    .line 203
    invoke-static {p0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v10, 0x40c00000    # 6.0f

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {p0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v7, v9, v11, v8, v10}, Landroid/widget/TextView;->setPadding(IIII)V

    if-nez p1, :cond_a2

    .line 204
    iget v8, p2, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    goto :goto_a4

    :cond_a2
    iget v8, p2, Lcom/etherealnymph/courseflow/Palette;->surface:I

    :goto_a4
    iget v9, p2, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v10, 0x3f800000    # 1.0f

    const/high16 v11, 0x40800000    # 4.0f

    invoke-static {p0, v8, v9, v10, v11}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v7, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 206
    new-instance v8, Landroid/widget/GridLayout$LayoutParams;

    .line 207
    invoke-static {p1}, Landroid/widget/GridLayout;->spec(I)Landroid/widget/GridLayout$Spec;

    move-result-object v9

    invoke-static {v6, v10}, Landroid/widget/GridLayout;->spec(IF)Landroid/widget/GridLayout$Spec;

    move-result-object v11

    invoke-direct {v8, v9, v11}, Landroid/widget/GridLayout$LayoutParams;-><init>(Landroid/widget/GridLayout$Spec;Landroid/widget/GridLayout$Spec;)V

    .line 208
    iput v5, v8, Landroid/widget/GridLayout$LayoutParams;->width:I

    .line 209
    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {p0, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v8, v9, v11, v12, v10}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 210
    invoke-virtual {v0, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v6, v6, 0x1

    goto :goto_66

    :cond_d9
    add-int/lit8 p1, p1, 0x1

    goto/16 :goto_59

    :cond_dd
    return-object v0
.end method

.method private static text(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;IFZ)Landroid/widget/TextView;
    .registers 6

    .line 174
    new-instance v0, Landroid/widget/TextView;

    invoke-direct {v0, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 175
    invoke-static {p1, p4}, Lcom/etherealnymph/courseflow/RichText;->inline(Ljava/lang/String;Z)Landroid/text/SpannableStringBuilder;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 p1, 0x2

    .line 176
    invoke-virtual {v0, p1, p3}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 177
    invoke-virtual {v0, p2}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 p1, 0x40400000    # 3.0f

    .line 178
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    int-to-float p0, p0

    const/high16 p1, 0x3f800000    # 1.0f

    invoke-virtual {v0, p0, p1}, Landroid/widget/TextView;->setLineSpacing(FF)V

    const/4 p0, 0x0

    .line 179
    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setIncludeFontPadding(Z)V

    .line 180
    invoke-virtual {v0, p0}, Landroid/widget/TextView;->setTextIsSelectable(Z)V

    return-object v0
.end method
