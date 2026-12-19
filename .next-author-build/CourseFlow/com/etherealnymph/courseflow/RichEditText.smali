.class public final Lcom/etherealnymph/courseflow/RichEditText;
.super Landroid/widget/EditText;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final ALIGN:Ljava/util/regex/Pattern;

.field private static final FILE:Ljava/util/regex/Pattern;

.field private static final IMAGE:Ljava/util/regex/Pattern;


# instance fields
.field private final attachments:Ljava/util/List;

.field private beforeLength:I

.field private downX:F

.field private downY:F

.field private formatListener:Ljava/lang/Runnable;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final pendingFormats:Ljava/util/ArrayList;


# direct methods
.method static bridge synthetic -$$Nest$fgetbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;)I
    .registers 1

    iget p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->beforeLength:I

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetpendingFormats(Lcom/etherealnymph/courseflow/RichEditText;)Ljava/util/ArrayList;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fputbeforeLength(Lcom/etherealnymph/courseflow/RichEditText;I)V
    .registers 2

    iput p1, p0, Lcom/etherealnymph/courseflow/RichEditText;->beforeLength:I

    return-void
.end method

.method static bridge synthetic -$$Nest$mnotifyFormats(Lcom/etherealnymph/courseflow/RichEditText;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method static constructor <clinit>()V
    .registers 1

    const-string v0, "!\\[([^\\]]*)\\]\\(attachment:([^)]+)\\)"

    .line 48
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichEditText;->IMAGE:Ljava/util/regex/Pattern;

    const-string v0, "\\[([^\\]]*)\\]\\(attachment:([^)]+)\\)"

    .line 49
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichEditText;->FILE:Ljava/util/regex/Pattern;

    const-string v0, "^\\{:\\s*(left|center|right)\\s*\\}\\s*"

    .line 50
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/RichEditText;->ALIGN:Ljava/util/regex/Pattern;

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/util/ArrayList;)V
    .registers 7

    .line 60
    invoke-direct {p0, p1}, Landroid/widget/EditText;-><init>(Landroid/content/Context;)V

    .line 55
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    .line 61
    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    if-nez p3, :cond_13

    .line 62
    new-instance p3, Ljava/util/ArrayList;

    invoke-direct {p3}, Ljava/util/ArrayList;-><init>()V

    :cond_13
    iput-object p3, p0, Lcom/etherealnymph/courseflow/RichEditText;->attachments:Ljava/util/List;

    .line 63
    invoke-virtual {p1}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p3

    invoke-virtual {p3}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p3

    iget p3, p3, Landroid/util/DisplayMetrics;->scaledDensity:F

    .line 64
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Ui;->inputBackground(Landroid/content/Context;Lcom/etherealnymph/courseflow/Palette;)Landroid/graphics/drawable/StateListDrawable;

    move-result-object p3

    invoke-virtual {p0, p3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 p3, 0x41500000    # 13.0f

    .line 65
    invoke-static {p1, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    const/high16 v1, 0x41300000    # 11.0f

    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {p1, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    invoke-virtual {p0, v0, v2, p3, p1}, Landroid/view/View;->setPadding(IIII)V

    .line 66
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setTextColor(I)V

    .line 67
    iget p1, p2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setHintTextColor(I)V

    const/4 p1, 0x2

    const/high16 p2, 0x41600000    # 14.0f

    .line 68
    invoke-virtual {p0, p1, p2}, Landroid/widget/TextView;->setTextSize(IF)V

    const p1, 0x800033

    .line 69
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setGravity(I)V

    const p1, 0x24001

    .line 70
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setInputType(I)V

    const/high16 p1, 0x10000000

    .line 73
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setImeOptions(I)V

    const/4 p1, 0x5

    .line 74
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setMinLines(I)V

    const/16 p1, 0x1e

    .line 75
    invoke-virtual {p0, p1}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 76
    new-instance p1, Lcom/etherealnymph/courseflow/NotesScreen$1;

    const/4 p2, 0x1

    invoke-direct {p1, p2, p0}, Lcom/etherealnymph/courseflow/NotesScreen$1;-><init>(ILjava/lang/Object;)V

    invoke-virtual {p0, p1}, Landroid/widget/TextView;->addTextChangedListener(Landroid/text/TextWatcher;)V

    return-void
.end method

.method private applySpan(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V
    .registers 6

    const/4 v0, 0x0

    .line 427
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 428
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    if-ne v0, v1, :cond_1d

    .line 430
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;

    const/4 v1, 0x4

    invoke-direct {v0, v1}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-direct {p0, p2, p1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 433
    :cond_1d
    iget-object v2, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->clear()V

    .line 434
    invoke-direct {p0, v0, v1, p1}, Lcom/etherealnymph/courseflow/RichEditText;->removeSpans(IILjava/lang/Class;)V

    .line 435
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    const/16 v2, 0x21

    invoke-interface {p1, p2, v0, v1, v2}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 436
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method private find(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;
    .registers 4

    .line 555
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->attachments:Ljava/util/List;

    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_6
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1b

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    invoke-virtual {v1, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_6

    return-object v0

    :cond_1b
    const/4 p0, 0x0

    return-object p0
.end method

.method private hasPending(Ljava/lang/Class;)Z
    .registers 3

    .line 202
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_6
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_18

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    invoke-virtual {p1, v0}, Ljava/lang/Class;->isInstance(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_6

    const/4 p0, 0x1

    return p0

    :cond_18
    const/4 p0, 0x0

    return p0
.end method

.method private hasSpan(Ljava/lang/Class;)Z
    .registers 6

    .line 207
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->selectionRange()[I

    move-result-object v0

    .line 208
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    const/4 v1, 0x0

    aget v2, v0, v1

    const/4 v3, 0x1

    aget v0, v0, v3

    invoke-interface {p0, v2, v0, p1}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p0

    array-length p0, p0

    if-lez p0, :cond_16

    move v1, v3

    :cond_16
    return v1
.end method

.method private insertPlaceholder(Landroid/text/style/ReplacementSpan;)V
    .registers 6

    .line 377
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    const/4 v1, 0x0

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 378
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v2

    if-le v0, v2, :cond_13

    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v0

    :cond_13
    if-lez v0, :cond_24

    .line 379
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    add-int/lit8 v3, v0, -0x1

    invoke-interface {v2, v3}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v2

    const/16 v3, 0xa

    if-eq v2, v3, :cond_24

    const/4 v1, 0x1

    :cond_24
    if-eqz v1, :cond_29

    const-string v2, "\n"

    goto :goto_2b

    :cond_29
    const-string v2, ""

    :goto_2b
    const-string v3, "\ufffc\n"

    .line 380
    invoke-virtual {v2, v3}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 381
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v3

    invoke-interface {v3, v0, v2}, Landroid/text/Editable;->insert(ILjava/lang/CharSequence;)Landroid/text/Editable;

    add-int/2addr v0, v1

    .line 383
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    add-int/lit8 v2, v0, 0x1

    const/16 v3, 0x21

    invoke-interface {v1, p1, v0, v2, v3}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 384
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result p1

    add-int/lit8 v0, v0, 0x2

    invoke-static {p1, v0}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-virtual {p0, p1}, Landroid/widget/EditText;->setSelection(I)V

    return-void
.end method

.method private isCollapsed()Z
    .registers 2

    .line 159
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result p0

    if-ne v0, p0, :cond_c

    const/4 p0, 0x1

    goto :goto_d

    :cond_c
    const/4 p0, 0x0

    :goto_d
    return p0
.end method

.method private lineRange()[I
    .registers 4

    .line 457
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    const/4 v1, 0x0

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 458
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result v2

    invoke-static {v0, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    .line 459
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p0

    add-int/lit8 v0, v0, -0x1

    .line 460
    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    const/16 v1, 0xa

    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->lastIndexOf(II)I

    move-result v0

    add-int/lit8 v0, v0, 0x1

    .line 461
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->indexOf(II)I

    move-result v1

    if-gez v1, :cond_31

    .line 462
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    .line 463
    :cond_31
    filled-new-array {v0, v1}, [I

    move-result-object p0

    return-object p0
.end method

.method private notifyFormats()V
    .registers 1

    .line 222
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->formatListener:Ljava/lang/Runnable;

    if-eqz p0, :cond_7

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_7
    return-void
.end method

.method private pendingStyle(I)Z
    .registers 4

    .line 187
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_6
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1e

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    .line 188
    instance-of v1, v0, Landroid/text/style/StyleSpan;

    if-eqz v1, :cond_6

    check-cast v0, Landroid/text/style/StyleSpan;

    invoke-virtual {v0}, Landroid/text/style/StyleSpan;->getStyle()I

    move-result v0

    if-ne v0, p1, :cond_6

    const/4 p0, 0x1

    return p0

    :cond_1e
    const/4 p0, 0x0

    return p0
.end method

.method private queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V
    .registers 8

    const/4 v0, 0x0

    .line 444
    :goto_1
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v2

    if-ge v0, v2, :cond_23

    .line 445
    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    .line 446
    invoke-virtual {p2, v2}, Ljava/lang/Class;->isInstance(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_20

    invoke-interface {p3, v2}, Ljava/util/function/Predicate;->test(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_20

    .line 447
    invoke-virtual {v1, v0}, Ljava/util/ArrayList;->remove(I)Ljava/lang/Object;

    .line 448
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void

    :cond_20
    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    .line 452
    :cond_23
    invoke-virtual {v1, p1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 453
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method private removeSpans(IILjava/lang/Class;)V
    .registers 6

    .line 440
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-interface {v0, p1, p2, p3}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p1

    array-length p2, p1

    const/4 p3, 0x0

    :goto_a
    if-ge p3, p2, :cond_18

    aget-object v0, p1, p3

    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    invoke-interface {v1, v0}, Landroid/text/Spannable;->removeSpan(Ljava/lang/Object;)V

    add-int/lit8 p3, p3, 0x1

    goto :goto_a

    :cond_18
    return-void
.end method

.method private selectionRange()[I
    .registers 3

    const/4 v0, 0x0

    .line 212
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 213
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result v1

    invoke-static {v0, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    if-ne v0, v1, :cond_20

    .line 215
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result p0

    if-ge v1, p0, :cond_1c

    add-int/lit8 v1, v1, 0x1

    goto :goto_20

    :cond_1c
    if-lez v0, :cond_20

    add-int/lit8 v0, v0, -0x1

    .line 218
    :cond_20
    :goto_20
    filled-new-array {v0, v1}, [I

    move-result-object p0

    return-object p0
.end method

.method private spanStyle(I)Z
    .registers 7

    .line 194
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->selectionRange()[I

    move-result-object v0

    .line 195
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    const/4 v1, 0x0

    aget v2, v0, v1

    const/4 v3, 0x1

    aget v0, v0, v3

    const-class v4, Landroid/text/style/StyleSpan;

    invoke-interface {p0, v2, v0, v4}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p0

    check-cast p0, [Landroid/text/style/StyleSpan;

    array-length v0, p0

    move v2, v1

    :goto_18
    if-ge v2, v0, :cond_26

    aget-object v4, p0, v2

    .line 196
    invoke-virtual {v4}, Landroid/text/style/StyleSpan;->getStyle()I

    move-result v4

    if-ne v4, p1, :cond_23

    return v3

    :cond_23
    add-int/lit8 v2, v2, 0x1

    goto :goto_18

    :cond_26
    return v1
.end method

.method private toggleSimple(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V
    .registers 7

    .line 409
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    const/4 v1, 0x0

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 410
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result v2

    invoke-static {v0, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    if-ne v0, v2, :cond_1d

    .line 412
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;

    const/4 v1, 0x2

    invoke-direct {v0, v1}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-direct {p0, p2, p1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 415
    :cond_1d
    iget-object v3, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->clear()V

    .line 416
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v3

    invoke-interface {v3, v0, v2, p1}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p1

    .line 417
    array-length v3, p1

    if-lez v3, :cond_40

    .line 418
    array-length p2, p1

    :goto_2e
    if-ge v1, p2, :cond_3c

    aget-object v0, p1, v1

    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    invoke-interface {v2, v0}, Landroid/text/Spannable;->removeSpan(Ljava/lang/Object;)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_2e

    .line 419
    :cond_3c
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void

    .line 422
    :cond_40
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    const/16 v1, 0x21

    invoke-interface {p1, p2, v0, v2, v1}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 423
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method private toggleStyle(I)V
    .registers 9

    .line 388
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionStart()I

    move-result v0

    const/4 v1, 0x0

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 389
    invoke-virtual {p0}, Landroid/widget/TextView;->getSelectionEnd()I

    move-result v2

    invoke-static {v0, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    .line 390
    const-class v3, Landroid/text/style/StyleSpan;

    if-ne v0, v2, :cond_23

    .line 391
    new-instance v0, Landroid/text/style/StyleSpan;

    invoke-direct {v0, p1}, Landroid/text/style/StyleSpan;-><init>(I)V

    new-instance v1, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda0;

    invoke-direct {v1, p1}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-direct {p0, v0, v3, v1}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 395
    :cond_23
    iget-object v4, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->clear()V

    .line 396
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v4

    invoke-interface {v4, v0, v2, v3}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v3

    check-cast v3, [Landroid/text/style/StyleSpan;

    .line 397
    array-length v4, v3

    :goto_33
    if-ge v1, v4, :cond_4b

    aget-object v5, v3, v1

    .line 398
    invoke-virtual {v5}, Landroid/text/style/StyleSpan;->getStyle()I

    move-result v6

    if-ne v6, p1, :cond_48

    .line 399
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-interface {p1, v5}, Landroid/text/Spannable;->removeSpan(Ljava/lang/Object;)V

    .line 400
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void

    :cond_48
    add-int/lit8 v1, v1, 0x1

    goto :goto_33

    .line 404
    :cond_4b
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    new-instance v3, Landroid/text/style/StyleSpan;

    invoke-direct {v3, p1}, Landroid/text/style/StyleSpan;-><init>(I)V

    const/16 p1, 0x21

    invoke-interface {v1, v3, v0, v2, p1}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 405
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method


# virtual methods
.method public final applyAlignment(I)V
    .registers 8

    .line 352
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->lineRange()[I

    move-result-object v0

    const/16 v1, 0x11

    if-ne p1, v1, :cond_b

    .line 354
    sget-object p1, Landroid/text/Layout$Alignment;->ALIGN_CENTER:Landroid/text/Layout$Alignment;

    goto :goto_15

    :cond_b
    const v1, 0x800005

    if-ne p1, v1, :cond_13

    .line 355
    sget-object p1, Landroid/text/Layout$Alignment;->ALIGN_OPPOSITE:Landroid/text/Layout$Alignment;

    goto :goto_15

    :cond_13
    sget-object p1, Landroid/text/Layout$Alignment;->ALIGN_NORMAL:Landroid/text/Layout$Alignment;

    :goto_15
    const/4 v1, 0x0

    .line 356
    aget v2, v0, v1

    const/4 v3, 0x1

    aget v4, v0, v3

    const-class v5, Landroid/text/style/AlignmentSpan;

    if-ne v2, v4, :cond_2d

    .line 357
    new-instance v0, Landroid/text/style/AlignmentSpan$Standard;

    invoke-direct {v0, p1}, Landroid/text/style/AlignmentSpan$Standard;-><init>(Landroid/text/Layout$Alignment;)V

    new-instance p1, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;

    invoke-direct {p1, v3}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-direct {p0, v0, v5, p1}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 360
    :cond_2d
    invoke-direct {p0, v2, v4, v5}, Lcom/etherealnymph/courseflow/RichEditText;->removeSpans(IILjava/lang/Class;)V

    .line 361
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    new-instance v4, Landroid/text/style/AlignmentSpan$Standard;

    invoke-direct {v4, p1}, Landroid/text/style/AlignmentSpan$Standard;-><init>(Landroid/text/Layout$Alignment;)V

    aget p1, v0, v1

    aget v0, v0, v3

    const/16 v1, 0x21

    invoke-interface {v2, v4, p1, v0, v1}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 363
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method public final applyColor(I)V
    .registers 3

    .line 313
    new-instance v0, Landroid/text/style/ForegroundColorSpan;

    invoke-direct {v0, p1}, Landroid/text/style/ForegroundColorSpan;-><init>(I)V

    const-class p1, Landroid/text/style/ForegroundColorSpan;

    invoke-direct {p0, p1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applySpan(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V

    return-void
.end method

.method public final applyHeading(I)V
    .registers 9

    .line 321
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->lineRange()[I

    move-result-object v0

    const/4 v1, 0x0

    .line 323
    aget v2, v0, v1

    const/4 v3, 0x1

    aget v4, v0, v3

    iget-object v5, p0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    const-class v6, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    if-ne v2, v4, :cond_28

    .line 324
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    add-int/lit8 v1, p1, -0x1

    mul-int/lit8 v1, v1, 0x4

    rsub-int/lit8 v1, v1, 0x1a

    int-to-float v1, v1

    iget v2, v5, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-direct {v0, v1, p1, v2}, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;-><init>(FII)V

    new-instance p1, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;

    const/4 v1, 0x3

    invoke-direct {p1, v1}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-direct {p0, v0, v6, p1}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 328
    :cond_28
    invoke-direct {p0, v2, v4, v6}, Lcom/etherealnymph/courseflow/RichEditText;->removeSpans(IILjava/lang/Class;)V

    .line 329
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    new-instance v4, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    add-int/lit8 v6, p1, -0x1

    mul-int/lit8 v6, v6, 0x4

    rsub-int/lit8 v6, v6, 0x1a

    int-to-float v6, v6

    iget v5, v5, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-direct {v4, v6, p1, v5}, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;-><init>(FII)V

    aget p1, v0, v1

    aget v0, v0, v3

    const/16 v1, 0x21

    invoke-interface {v2, v4, p1, v0, v1}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 331
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method public final applySize(F)V
    .registers 4

    .line 317
    new-instance v0, Landroid/text/style/RelativeSizeSpan;

    const/high16 v1, 0x41600000    # 14.0f

    div-float/2addr p1, v1

    invoke-direct {v0, p1}, Landroid/text/style/RelativeSizeSpan;-><init>(F)V

    const-class p1, Landroid/text/style/RelativeSizeSpan;

    invoke-direct {p0, p1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->applySpan(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V

    return-void
.end method

.method public final getMarkup()Ljava/lang/String;
    .registers 17

    .line 289
    invoke-virtual/range {p0 .. p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    .line 562
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    .line 563
    invoke-interface {v0}, Ljava/lang/CharSequence;->length()I

    move-result v2

    const/4 v3, 0x0

    move v4, v3

    :goto_f
    if-gt v3, v2, :cond_2ca

    move v5, v3

    :goto_12
    const/16 v6, 0xa

    if-ge v5, v2, :cond_1f

    .line 567
    invoke-interface {v0, v5}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v7

    if-eq v7, v6, :cond_1f

    add-int/lit8 v5, v5, 0x1

    goto :goto_12

    .line 578
    :cond_1f
    const-class v6, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;

    invoke-interface {v0, v3, v5, v6}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v6

    check-cast v6, [Lcom/etherealnymph/courseflow/RichEditText$TableSpan;

    .line 579
    array-length v7, v6

    move v8, v4

    :goto_29
    if-ge v8, v7, :cond_40

    aget-object v9, v6, v8

    .line 580
    invoke-interface {v0, v9}, Landroid/text/Spanned;->getSpanStart(Ljava/lang/Object;)I

    move-result v10

    if-gt v10, v3, :cond_3d

    invoke-interface {v0, v9}, Landroid/text/Spanned;->getSpanEnd(Ljava/lang/Object;)I

    move-result v10

    if-lt v10, v5, :cond_3d

    .line 581
    iget-object v3, v9, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;->markup:Ljava/lang/String;

    goto/16 :goto_2b8

    :cond_3d
    add-int/lit8 v8, v8, 0x1

    goto :goto_29

    .line 584
    :cond_40
    const-class v6, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    invoke-interface {v0, v3, v5, v6}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v6

    check-cast v6, [Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    .line 585
    array-length v7, v6

    move v8, v4

    :goto_4a
    if-ge v8, v7, :cond_b3

    aget-object v9, v6, v8

    .line 586
    invoke-interface {v0, v9}, Landroid/text/Spanned;->getSpanStart(Ljava/lang/Object;)I

    move-result v10

    if-gt v10, v3, :cond_b0

    invoke-interface {v0, v9}, Landroid/text/Spanned;->getSpanEnd(Ljava/lang/Object;)I

    move-result v10

    if-lt v10, v5, :cond_b0

    .line 772
    iget-object v3, v9, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    .line 772
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v6, "image"

    invoke-virtual {v6, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    const-string v6, ")"

    const-string v7, "](attachment:"

    if-eqz v4, :cond_87

    .line 773
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    new-instance v8, Ljava/lang/StringBuilder;

    const-string v9, "!["

    invoke-direct {v8, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_2b8

    .line 775
    :cond_87
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Pickers;->typeLabel(Lcom/etherealnymph/courseflow/Store$Attachment;)Ljava/lang/String;

    move-result-object v4

    iget-object v8, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    new-instance v9, Ljava/lang/StringBuilder;

    const-string v10, "["

    invoke-direct {v9, v10}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v9, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "\uff1a"

    invoke-virtual {v9, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_2b8

    :cond_b0
    add-int/lit8 v8, v8, 0x1

    goto :goto_4a

    .line 592
    :cond_b3
    const-class v6, Landroid/text/style/AlignmentSpan;

    invoke-interface {v0, v3, v5, v6}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v6

    check-cast v6, [Landroid/text/style/AlignmentSpan;

    .line 593
    array-length v7, v6

    if-lez v7, :cond_d2

    .line 594
    aget-object v6, v6, v4

    invoke-interface {v6}, Landroid/text/style/AlignmentSpan;->getAlignment()Landroid/text/Layout$Alignment;

    move-result-object v6

    .line 595
    sget-object v7, Landroid/text/Layout$Alignment;->ALIGN_CENTER:Landroid/text/Layout$Alignment;

    if-ne v6, v7, :cond_cb

    const-string v6, "{: center}"

    goto :goto_d4

    .line 596
    :cond_cb
    sget-object v7, Landroid/text/Layout$Alignment;->ALIGN_OPPOSITE:Landroid/text/Layout$Alignment;

    if-ne v6, v7, :cond_d2

    const-string v6, "{: right}"

    goto :goto_d4

    :cond_d2
    const-string v6, ""

    .line 598
    :goto_d4
    const-class v7, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    invoke-interface {v0, v3, v5, v7}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v7

    check-cast v7, [Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    .line 599
    array-length v8, v7

    if-lez v8, :cond_f6

    new-instance v8, Ljava/lang/String;

    aget-object v7, v7, v4

    iget v7, v7, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->level:I

    new-array v7, v7, [C

    invoke-direct {v8, v7}, Ljava/lang/String;-><init>([C)V

    const/16 v7, 0x23

    invoke-virtual {v8, v4, v7}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object v7

    const-string v8, " "

    .line 0
    invoke-static {v6, v7, v8}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    .line 600
    :cond_f6
    const-class v7, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    invoke-interface {v0, v3, v5, v7}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v7

    check-cast v7, [Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    .line 601
    array-length v7, v7

    if-lez v7, :cond_112

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v6, "> "

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    .line 603
    :cond_112
    new-instance v7, Ljava/util/TreeMap;

    invoke-direct {v7}, Ljava/util/TreeMap;-><init>()V

    .line 604
    new-instance v8, Ljava/util/TreeMap;

    invoke-direct {v8}, Ljava/util/TreeMap;-><init>()V

    .line 605
    const-class v9, Ljava/lang/Object;

    invoke-interface {v0, v3, v5, v9}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v9

    .line 606
    array-length v10, v9

    :goto_123
    const/4 v11, 0x1

    if-ge v4, v10, :cond_238

    aget-object v12, v9, v4

    .line 607
    instance-of v13, v12, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    if-nez v13, :cond_230

    instance-of v13, v12, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    if-nez v13, :cond_230

    instance-of v13, v12, Landroid/text/style/AlignmentSpan;

    if-nez v13, :cond_230

    instance-of v13, v12, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;

    if-nez v13, :cond_230

    instance-of v13, v12, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    if-eqz v13, :cond_13e

    goto/16 :goto_230

    .line 610
    :cond_13e
    invoke-interface {v0, v12}, Landroid/text/Spanned;->getSpanStart(Ljava/lang/Object;)I

    move-result v13

    invoke-static {v3, v13}, Ljava/lang/Math;->max(II)I

    move-result v13

    .line 611
    invoke-interface {v0, v12}, Landroid/text/Spanned;->getSpanEnd(Ljava/lang/Object;)I

    move-result v14

    invoke-static {v5, v14}, Ljava/lang/Math;->min(II)I

    move-result v14

    if-lt v13, v14, :cond_152

    goto/16 :goto_230

    .line 646
    :cond_152
    instance-of v15, v12, Landroid/text/style/StyleSpan;

    if-eqz v15, :cond_17d

    .line 647
    move-object v15, v12

    check-cast v15, Landroid/text/style/StyleSpan;

    invoke-virtual {v15}, Landroid/text/style/StyleSpan;->getStyle()I

    move-result v15

    move/from16 p0, v3

    const-string v3, "**"

    if-ne v15, v11, :cond_169

    .line 648
    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_201

    :cond_169
    const/4 v11, 0x2

    if-ne v15, v11, :cond_174

    const-string v3, "*"

    .line 649
    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_201

    :cond_174
    const/4 v11, 0x3

    if-ne v15, v11, :cond_17f

    .line 650
    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_201

    :cond_17d
    move/from16 p0, v3

    .line 652
    :cond_17f
    instance-of v3, v12, Landroid/text/style/UnderlineSpan;

    if-eqz v3, :cond_18b

    const-string v3, "__"

    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto/16 :goto_201

    .line 653
    :cond_18b
    instance-of v3, v12, Landroid/text/style/StrikethroughSpan;

    if-eqz v3, :cond_196

    const-string v3, "~~"

    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto :goto_201

    .line 654
    :cond_196
    instance-of v3, v12, Landroid/text/style/BackgroundColorSpan;

    if-eqz v3, :cond_1a1

    const-string v3, "=="

    filled-new-array {v3, v3}, [Ljava/lang/String;

    move-result-object v3

    goto :goto_201

    .line 655
    :cond_1a1
    instance-of v3, v12, Landroid/text/style/ForegroundColorSpan;

    const-string v11, "]"

    if-eqz v3, :cond_1d7

    .line 656
    check-cast v12, Landroid/text/style/ForegroundColorSpan;

    invoke-virtual {v12}, Landroid/text/style/ForegroundColorSpan;->getForegroundColor()I

    move-result v3

    const v12, 0xffffff

    and-int/2addr v3, v12

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    filled-new-array {v3}, [Ljava/lang/Object;

    move-result-object v3

    const-string v12, "#%06X"

    invoke-static {v12, v3}, Ljava/lang/String;->format(Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v3

    .line 657
    new-instance v12, Ljava/lang/StringBuilder;

    const-string v15, "[color="

    invoke-direct {v12, v15}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const-string v11, "[/color]"

    filled-new-array {v3, v11}, [Ljava/lang/String;

    move-result-object v3

    goto :goto_201

    .line 659
    :cond_1d7
    instance-of v3, v12, Landroid/text/style/RelativeSizeSpan;

    if-eqz v3, :cond_200

    .line 660
    check-cast v12, Landroid/text/style/RelativeSizeSpan;

    invoke-virtual {v12}, Landroid/text/style/RelativeSizeSpan;->getSizeChange()F

    move-result v3

    const/high16 v12, 0x41600000    # 14.0f

    mul-float/2addr v3, v12

    invoke-static {v3}, Ljava/lang/Math;->round(F)I

    move-result v3

    .line 661
    new-instance v12, Ljava/lang/StringBuilder;

    const-string v15, "[size="

    invoke-direct {v12, v15}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const-string v11, "[/size]"

    filled-new-array {v3, v11}, [Ljava/lang/String;

    move-result-object v3

    goto :goto_201

    :cond_200
    const/4 v3, 0x0

    :goto_201
    if-nez v3, :cond_204

    goto :goto_232

    :cond_204
    const/4 v11, 0x0

    .line 615
    aget-object v11, v3, v11

    .line 642
    invoke-static {v13}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v12

    new-instance v13, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v15, 0x4

    invoke-direct {v13, v15}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-interface {v7, v12, v13}, Ljava/util/Map;->computeIfAbsent(Ljava/lang/Object;Ljava/util/function/Function;)Ljava/lang/Object;

    move-result-object v12

    check-cast v12, Ljava/util/List;

    invoke-interface {v12, v11}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    const/4 v11, 0x1

    .line 616
    aget-object v3, v3, v11

    .line 642
    invoke-static {v14}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v11

    new-instance v12, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    invoke-direct {v12, v15}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-interface {v8, v11, v12}, Ljava/util/Map;->computeIfAbsent(Ljava/lang/Object;Ljava/util/function/Function;)Ljava/lang/Object;

    move-result-object v11

    check-cast v11, Ljava/util/List;

    invoke-interface {v11, v3}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    goto :goto_232

    :cond_230
    :goto_230
    move/from16 p0, v3

    :goto_232
    add-int/lit8 v4, v4, 0x1

    move/from16 v3, p0

    goto/16 :goto_123

    :cond_238
    move/from16 p0, v3

    .line 619
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3, v6}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    move/from16 v4, p0

    :goto_241
    if-gt v4, v5, :cond_294

    if-ge v4, v5, :cond_291

    .line 622
    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v6

    invoke-virtual {v8, v6}, Ljava/util/TreeMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Ljava/util/List;

    if-eqz v6, :cond_265

    .line 624
    invoke-interface {v6}, Ljava/util/List;->size()I

    move-result v9

    add-int/lit8 v9, v9, -0x1

    :goto_257
    if-ltz v9, :cond_265

    invoke-interface {v6, v9}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Ljava/lang/String;

    invoke-virtual {v3, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v9, v9, -0x1

    goto :goto_257

    .line 626
    :cond_265
    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v6

    invoke-virtual {v7, v6}, Ljava/util/TreeMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Ljava/util/List;

    if-eqz v6, :cond_285

    .line 628
    invoke-interface {v6}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :goto_275
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v9

    if-eqz v9, :cond_285

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Ljava/lang/String;

    invoke-virtual {v3, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_275

    .line 630
    :cond_285
    invoke-interface {v0, v4}, Ljava/lang/CharSequence;->charAt(I)C

    move-result v6

    const v9, 0xfffc

    if-eq v6, v9, :cond_291

    .line 631
    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    :cond_291
    add-int/lit8 v4, v4, 0x1

    goto :goto_241

    .line 634
    :cond_294
    invoke-static {v5}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v4

    invoke-virtual {v8, v4}, Ljava/util/TreeMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Ljava/util/List;

    if-eqz v4, :cond_2b4

    .line 636
    invoke-interface {v4}, Ljava/util/List;->size()I

    move-result v6

    add-int/lit8 v6, v6, -0x1

    :goto_2a6
    if-ltz v6, :cond_2b4

    invoke-interface {v4, v6}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/lang/String;

    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v6, v6, -0x1

    goto :goto_2a6

    .line 638
    :cond_2b4
    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    .line 568
    :goto_2b8
    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    if-ge v5, v2, :cond_2c2

    const/16 v3, 0xa

    .line 569
    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    :cond_2c2
    if-lt v5, v2, :cond_2c5

    goto :goto_2ca

    :cond_2c5
    add-int/lit8 v3, v5, 0x1

    const/4 v4, 0x0

    goto/16 :goto_f

    .line 573
    :cond_2ca
    :goto_2ca
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public final insertAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V
    .registers 4

    if-nez p1, :cond_3

    return-void

    .line 373
    :cond_3
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-direct {v0, p1, v1}, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;-><init>(Lcom/etherealnymph/courseflow/Store$Attachment;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->insertPlaceholder(Landroid/text/style/ReplacementSpan;)V

    return-void
.end method

.method public final insertTable()V
    .registers 4

    .line 368
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "| \u52171 | \u52172 |\n|---|---|\n| \u5185\u5bb9 | \u5185\u5bb9 |"

    invoke-direct {v0, v2, v1}, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;-><init>(Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->insertPlaceholder(Landroid/text/style/ReplacementSpan;)V

    return-void
.end method

.method public final isBoldActive()Z
    .registers 3

    const/4 v0, 0x1

    .line 117
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->pendingStyle(I)Z

    move-result v1

    if-nez v1, :cond_15

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    if-nez v1, :cond_14

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->spanStyle(I)Z

    move-result p0

    if-eqz p0, :cond_14

    goto :goto_15

    :cond_14
    const/4 v0, 0x0

    :cond_15
    :goto_15
    return v0
.end method

.method public final isHeadingActive(I)Z
    .registers 7

    .line 138
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditText;->pendingFormats:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_6
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    const/4 v2, 0x1

    if-eqz v1, :cond_1c

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    .line 139
    instance-of v3, v1, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    if-eqz v3, :cond_6

    check-cast v1, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    iget v1, v1, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->level:I

    if-ne v1, p1, :cond_6

    return v2

    .line 141
    :cond_1c
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v0

    const/4 v1, 0x0

    if-eqz v0, :cond_24

    return v1

    .line 142
    :cond_24
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->lineRange()[I

    move-result-object v0

    .line 144
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    aget v3, v0, v1

    aget v0, v0, v2

    const-class v4, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    invoke-interface {p0, v3, v0, v4}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p0

    check-cast p0, [Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    array-length v0, p0

    move v3, v1

    :goto_3a
    if-ge v3, v0, :cond_46

    aget-object v4, p0, v3

    .line 145
    iget v4, v4, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;->level:I

    if-ne v4, p1, :cond_43

    return v2

    :cond_43
    add-int/lit8 v3, v3, 0x1

    goto :goto_3a

    :cond_46
    return v1
.end method

.method public final isHighlightActive()Z
    .registers 3

    .line 133
    const-class v0, Landroid/text/style/BackgroundColorSpan;

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasPending(Ljava/lang/Class;)Z

    move-result v1

    if-nez v1, :cond_17

    .line 134
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    if-nez v1, :cond_15

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasSpan(Ljava/lang/Class;)Z

    move-result p0

    if-eqz p0, :cond_15

    goto :goto_17

    :cond_15
    const/4 p0, 0x0

    goto :goto_18

    :cond_17
    :goto_17
    const/4 p0, 0x1

    :goto_18
    return p0
.end method

.method public final isItalicActive()Z
    .registers 3

    const/4 v0, 0x2

    .line 121
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->pendingStyle(I)Z

    move-result v1

    if-nez v1, :cond_16

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    if-nez v1, :cond_14

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->spanStyle(I)Z

    move-result p0

    if-eqz p0, :cond_14

    goto :goto_16

    :cond_14
    const/4 p0, 0x0

    goto :goto_17

    :cond_16
    :goto_16
    const/4 p0, 0x1

    :goto_17
    return p0
.end method

.method public final isQuoteActive()Z
    .registers 6

    .line 151
    const-class v0, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasPending(Ljava/lang/Class;)Z

    move-result v1

    const/4 v2, 0x1

    if-eqz v1, :cond_a

    return v2

    .line 152
    :cond_a
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    const/4 v3, 0x0

    if-eqz v1, :cond_12

    return v3

    .line 153
    :cond_12
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->lineRange()[I

    move-result-object v1

    .line 155
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    aget v4, v1, v3

    aget v1, v1, v2

    invoke-interface {p0, v4, v1, v0}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object p0

    check-cast p0, [Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    array-length p0, p0

    if-lez p0, :cond_28

    goto :goto_29

    :cond_28
    move v2, v3

    :goto_29
    return v2
.end method

.method public final isStrikeActive()Z
    .registers 3

    .line 129
    const-class v0, Landroid/text/style/StrikethroughSpan;

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasPending(Ljava/lang/Class;)Z

    move-result v1

    if-nez v1, :cond_17

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    if-nez v1, :cond_15

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasSpan(Ljava/lang/Class;)Z

    move-result p0

    if-eqz p0, :cond_15

    goto :goto_17

    :cond_15
    const/4 p0, 0x0

    goto :goto_18

    :cond_17
    :goto_17
    const/4 p0, 0x1

    :goto_18
    return p0
.end method

.method public final isUnderlineActive()Z
    .registers 3

    .line 125
    const-class v0, Landroid/text/style/UnderlineSpan;

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasPending(Ljava/lang/Class;)Z

    move-result v1

    if-nez v1, :cond_17

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isCollapsed()Z

    move-result v1

    if-nez v1, :cond_15

    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->hasSpan(Ljava/lang/Class;)Z

    move-result p0

    if-eqz p0, :cond_15

    goto :goto_17

    :cond_15
    const/4 p0, 0x0

    goto :goto_18

    :cond_17
    :goto_17
    const/4 p0, 0x1

    :goto_18
    return p0
.end method

.method protected final onSelectionChanged(II)V
    .registers 3

    .line 227
    invoke-super {p0, p1, p2}, Landroid/widget/TextView;->onSelectionChanged(II)V

    .line 228
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method public final onTouchEvent(Landroid/view/MotionEvent;)Z
    .registers 9

    .line 236
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    if-nez v0, :cond_14

    .line 237
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/courseflow/RichEditText;->downX:F

    .line 238
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/courseflow/RichEditText;->downY:F

    goto/16 :goto_c1

    .line 239
    :cond_14
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    const/4 v1, 0x1

    if-ne v0, v1, :cond_c1

    .line 240
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    iget v2, p0, Lcom/etherealnymph/courseflow/RichEditText;->downX:F

    sub-float/2addr v0, v2

    invoke-static {v0}, Ljava/lang/Math;->abs(F)F

    move-result v0

    const/high16 v2, 0x41400000    # 12.0f

    cmpg-float v0, v0, v2

    if-gez v0, :cond_c1

    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result v0

    iget v3, p0, Lcom/etherealnymph/courseflow/RichEditText;->downY:F

    sub-float/2addr v0, v3

    invoke-static {v0}, Ljava/lang/Math;->abs(F)F

    move-result v0

    cmpg-float v0, v0, v2

    if-gez v0, :cond_c1

    .line 241
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getX()F

    move-result v0

    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result v2

    invoke-virtual {p0, v0, v2}, Landroid/widget/TextView;->getOffsetForPosition(FF)I

    move-result v0

    .line 242
    invoke-virtual {p0}, Landroid/widget/TextView;->length()I

    move-result v2

    add-int/lit8 v3, v0, 0x1

    invoke-static {v2, v3}, Ljava/lang/Math;->min(II)I

    move-result v2

    const/4 v3, 0x0

    if-gt v2, v0, :cond_5a

    add-int/lit8 v0, v0, -0x1

    .line 243
    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    :cond_5a
    if-gez v0, :cond_5d

    move v0, v3

    .line 245
    :cond_5d
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v4

    invoke-static {v2, v0}, Ljava/lang/Math;->max(II)I

    move-result v2

    const-class v5, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    invoke-interface {v4, v0, v2, v5}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v0

    check-cast v0, [Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    array-length v2, v0

    :goto_6e
    if-ge v3, v2, :cond_c1

    aget-object v4, v0, v3

    .line 247
    iget-object v5, v4, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v6, "image"

    invoke-virtual {v6, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_be

    .line 258
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p1

    instance-of p1, p1, Lcom/etherealnymph/courseflow/MainActivity;

    if-nez p1, :cond_87

    goto :goto_bd

    .line 259
    :cond_87
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    .line 260
    iget-object p1, v4, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const/16 v2, 0x578

    invoke-static {v2, v2, v0}, Lcom/etherealnymph/courseflow/Pickers;->decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;

    move-result-object v0

    if-nez v0, :cond_9a

    goto :goto_bd

    .line 262
    :cond_9a
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v3

    const-string v4, "\u67e5\u770b\u56fe\u7247"

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    invoke-direct {v2, p0, v3, v4, p1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 263
    new-instance p1, Landroid/widget/ImageView;

    invoke-direct {p1, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 264
    invoke-virtual {p1, v1}, Landroid/widget/ImageView;->setAdjustViewBounds(Z)V

    .line 265
    sget-object p0, Landroid/widget/ImageView$ScaleType;->FIT_CENTER:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {p1, p0}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    .line 266
    invoke-virtual {p1, v0}, Landroid/widget/ImageView;->setImageBitmap(Landroid/graphics/Bitmap;)V

    .line 267
    invoke-virtual {v2, p1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 268
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    :goto_bd
    return v1

    :cond_be
    add-int/lit8 v3, v3, 0x1

    goto :goto_6e

    .line 254
    :cond_c1
    :goto_c1
    invoke-super {p0, p1}, Landroid/view/View;->onTouchEvent(Landroid/view/MotionEvent;)Z

    move-result p0

    return p0
.end method

.method public final setFormatListener(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda2;)V
    .registers 2

    .line 106
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditText;->formatListener:Ljava/lang/Runnable;

    .line 107
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method public final setMarkup(Ljava/lang/String;)V
    .registers 20

    move-object/from16 v0, p0

    const-string v1, ""

    if-nez p1, :cond_8

    move-object v2, v1

    goto :goto_a

    :cond_8
    move-object/from16 v2, p1

    .line 469
    :goto_a
    new-instance v3, Landroid/text/SpannableStringBuilder;

    invoke-direct {v3}, Landroid/text/SpannableStringBuilder;-><init>()V

    const-string v4, "\r\n"

    const-string v5, "\n"

    .line 470
    invoke-virtual {v2, v4, v5}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v2

    const/4 v4, -0x1

    invoke-virtual {v2, v5, v4}, Ljava/lang/String;->split(Ljava/lang/String;I)[Ljava/lang/String;

    move-result-object v2

    const/4 v7, 0x0

    .line 471
    :goto_1d
    array-length v8, v2

    if-ge v7, v8, :cond_1ec

    .line 472
    aget-object v8, v2, v7

    .line 473
    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    const-string v10, "|"

    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    const/16 v11, 0xa

    const/4 v12, 0x1

    const/16 v13, 0x21

    const v14, 0xfffc

    iget-object v15, v0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz v9, :cond_86

    .line 475
    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    .line 476
    :goto_3d
    array-length v9, v2

    if-ge v7, v9, :cond_5e

    aget-object v9, v2, v7

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9, v10}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_5e

    .line 477
    aget-object v9, v2, v7

    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    array-length v9, v2

    sub-int/2addr v9, v12

    if-ne v7, v9, :cond_57

    move-object v9, v1

    goto :goto_58

    :cond_57
    move-object v9, v5

    :goto_58
    invoke-virtual {v8, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 v7, v7, 0x1

    goto :goto_3d

    .line 480
    :cond_5e
    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v9

    .line 481
    invoke-virtual {v3, v14}, Landroid/text/SpannableStringBuilder;->append(C)Landroid/text/SpannableStringBuilder;

    .line 482
    new-instance v10, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v8

    invoke-direct {v10, v8, v15}, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;-><init>(Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v8

    invoke-virtual {v3, v10, v9, v8, v13}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    add-int/lit8 v7, v7, -0x1

    .line 485
    array-length v8, v2

    add-int/2addr v8, v4

    if-ge v7, v8, :cond_82

    .line 551
    invoke-virtual {v3, v11}, Landroid/text/SpannableStringBuilder;->append(C)Landroid/text/SpannableStringBuilder;

    :cond_82
    move v6, v4

    move v4, v12

    goto/16 :goto_1e8

    .line 488
    :cond_86
    sget-object v9, Lcom/etherealnymph/courseflow/RichEditText;->IMAGE:Ljava/util/regex/Pattern;

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v9, v10}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v9

    .line 489
    sget-object v10, Lcom/etherealnymph/courseflow/RichEditText;->FILE:Ljava/util/regex/Pattern;

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v10, v6}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v6

    .line 491
    invoke-virtual {v9}, Ljava/util/regex/Matcher;->matches()Z

    move-result v10

    const/16 v16, 0x0

    const/4 v12, 0x2

    if-eqz v10, :cond_ac

    invoke-virtual {v9, v12}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v6

    invoke-direct {v0, v6}, Lcom/etherealnymph/courseflow/RichEditText;->find(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v6

    goto :goto_bd

    .line 492
    :cond_ac
    invoke-virtual {v6}, Ljava/util/regex/Matcher;->matches()Z

    move-result v9

    if-eqz v9, :cond_bb

    invoke-virtual {v6, v12}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v6

    invoke-direct {v0, v6}, Lcom/etherealnymph/courseflow/RichEditText;->find(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v6

    goto :goto_bd

    :cond_bb
    move-object/from16 v6, v16

    :goto_bd
    if-eqz v6, :cond_dc

    .line 494
    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v8

    .line 495
    invoke-virtual {v3, v14}, Landroid/text/SpannableStringBuilder;->append(C)Landroid/text/SpannableStringBuilder;

    .line 496
    new-instance v9, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;

    invoke-direct {v9, v6, v15}, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;-><init>(Lcom/etherealnymph/courseflow/Store$Attachment;Lcom/etherealnymph/courseflow/Palette;)V

    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v6

    invoke-virtual {v3, v9, v8, v6, v13}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    .line 498
    array-length v6, v2

    add-int/2addr v6, v4

    if-ge v7, v6, :cond_d9

    .line 551
    invoke-virtual {v3, v11}, Landroid/text/SpannableStringBuilder;->append(C)Landroid/text/SpannableStringBuilder;

    :cond_d9
    move v6, v4

    goto/16 :goto_1e7

    .line 503
    :cond_dc
    sget-object v6, Lcom/etherealnymph/courseflow/RichEditText;->ALIGN:Ljava/util/regex/Pattern;

    invoke-virtual {v6, v8}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v6

    .line 504
    invoke-virtual {v6}, Ljava/util/regex/Matcher;->find()Z

    move-result v9

    if-eqz v9, :cond_f5

    const/4 v9, 0x1

    .line 505
    invoke-virtual {v6, v9}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v16

    .line 506
    invoke-virtual {v6}, Ljava/util/regex/Matcher;->end()I

    move-result v6

    invoke-virtual {v8, v6}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v8

    :cond_f5
    move-object/from16 v6, v16

    const-string v9, "### "

    .line 509
    invoke-virtual {v8, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    const/4 v10, 0x4

    const/4 v14, 0x3

    if-eqz v9, :cond_107

    .line 511
    invoke-virtual {v8, v10}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v8

    move v9, v14

    goto :goto_124

    :cond_107
    const-string v9, "## "

    .line 512
    invoke-virtual {v8, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_115

    .line 514
    invoke-virtual {v8, v14}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v8

    move v9, v12

    goto :goto_124

    :cond_115
    const-string v9, "# "

    .line 515
    invoke-virtual {v8, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_123

    .line 517
    invoke-virtual {v8, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v8

    const/4 v9, 0x1

    goto :goto_124

    :cond_123
    const/4 v9, 0x0

    :goto_124
    const-string v14, "> "

    .line 519
    invoke-virtual {v8, v14}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v14

    if-eqz v14, :cond_130

    .line 520
    invoke-virtual {v8, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v8

    :cond_130
    const-string v11, "- [ ] "

    .line 521
    invoke-virtual {v8, v11}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v11

    const/4 v4, 0x6

    if-eqz v11, :cond_14c

    invoke-virtual {v8, v4}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v4

    new-instance v8, Ljava/lang/StringBuilder;

    const-string v11, "\u2610 "

    invoke-direct {v8, v11}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    goto :goto_18a

    :cond_14c
    const-string v11, "- [x] "

    .line 522
    invoke-virtual {v8, v11}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v11

    if-nez v11, :cond_178

    const-string v11, "- [X] "

    invoke-virtual {v8, v11}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v11

    if-eqz v11, :cond_15d

    goto :goto_178

    :cond_15d
    const-string v4, "- "

    .line 524
    invoke-virtual {v8, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_18a

    .line 525
    invoke-virtual {v8, v12}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v4

    new-instance v8, Ljava/lang/StringBuilder;

    const-string v11, "\u2022 "

    invoke-direct {v8, v11}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    goto :goto_18a

    .line 523
    :cond_178
    :goto_178
    invoke-virtual {v8, v4}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v4

    new-instance v8, Ljava/lang/StringBuilder;

    const-string v11, "\u2611 "

    invoke-direct {v8, v11}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    .line 528
    :cond_18a
    :goto_18a
    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v4

    .line 529
    iget v11, v15, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v11, 0x0

    invoke-static {v8, v11}, Lcom/etherealnymph/courseflow/RichText;->inline(Ljava/lang/String;Z)Landroid/text/SpannableStringBuilder;

    move-result-object v8

    .line 530
    invoke-virtual {v3, v8}, Landroid/text/SpannableStringBuilder;->append(Ljava/lang/CharSequence;)Landroid/text/SpannableStringBuilder;

    .line 531
    invoke-virtual {v3}, Landroid/text/SpannableStringBuilder;->length()I

    move-result v8

    if-lez v9, :cond_1af

    .line 533
    new-instance v12, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;

    add-int/lit8 v17, v9, -0x1

    mul-int/lit8 v17, v17, 0x4

    rsub-int/lit8 v10, v17, 0x1a

    int-to-float v10, v10

    iget v11, v15, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-direct {v12, v10, v9, v11}, Lcom/etherealnymph/courseflow/RichEditText$HeadingSpan;-><init>(FII)V

    invoke-virtual {v3, v12, v4, v8, v13}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    :cond_1af
    if-eqz v14, :cond_1bb

    .line 537
    new-instance v9, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    iget v10, v15, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-direct {v9, v10}, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;-><init>(I)V

    invoke-virtual {v3, v9, v4, v8, v13}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    :cond_1bb
    if-eqz v6, :cond_1dd

    const-string v9, "center"

    .line 540
    invoke-virtual {v9, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v9

    if-eqz v9, :cond_1c8

    sget-object v6, Landroid/text/Layout$Alignment;->ALIGN_CENTER:Landroid/text/Layout$Alignment;

    goto :goto_1d5

    :cond_1c8
    const-string v9, "right"

    .line 541
    invoke-virtual {v9, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_1d3

    sget-object v6, Landroid/text/Layout$Alignment;->ALIGN_OPPOSITE:Landroid/text/Layout$Alignment;

    goto :goto_1d5

    .line 542
    :cond_1d3
    sget-object v6, Landroid/text/Layout$Alignment;->ALIGN_NORMAL:Landroid/text/Layout$Alignment;

    .line 543
    :goto_1d5
    new-instance v9, Landroid/text/style/AlignmentSpan$Standard;

    invoke-direct {v9, v6}, Landroid/text/style/AlignmentSpan$Standard;-><init>(Landroid/text/Layout$Alignment;)V

    invoke-virtual {v3, v9, v4, v8, v13}, Landroid/text/SpannableStringBuilder;->setSpan(Ljava/lang/Object;III)V

    .line 545
    :cond_1dd
    array-length v4, v2

    const/4 v6, -0x1

    add-int/2addr v4, v6

    if-ge v7, v4, :cond_1e7

    const/16 v4, 0xa

    .line 551
    invoke-virtual {v3, v4}, Landroid/text/SpannableStringBuilder;->append(C)Landroid/text/SpannableStringBuilder;

    :cond_1e7
    :goto_1e7
    const/4 v4, 0x1

    :goto_1e8
    add-int/2addr v7, v4

    move v4, v6

    goto/16 :goto_1d

    .line 111
    :cond_1ec
    invoke-virtual {v0, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 112
    invoke-virtual/range {p0 .. p0}, Landroid/widget/TextView;->length()I

    move-result v1

    invoke-virtual/range {p0 .. p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    invoke-interface {v2}, Ljava/lang/CharSequence;->length()I

    move-result v2

    invoke-static {v1, v2}, Ljava/lang/Math;->min(II)I

    move-result v1

    invoke-virtual {v0, v1}, Landroid/widget/EditText;->setSelection(I)V

    .line 113
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method final setRichAttachments(Ljava/util/List;)V
    .registers 2

    .line 272
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText;->attachments:Ljava/util/List;

    invoke-interface {p0}, Ljava/util/List;->clear()V

    .line 273
    invoke-interface {p0, p1}, Ljava/util/List;->addAll(Ljava/util/Collection;)Z

    return-void
.end method

.method public final toggleBold()V
    .registers 2

    const/4 v0, 0x1

    .line 293
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleStyle(I)V

    return-void
.end method

.method public final toggleHighlight()V
    .registers 3

    .line 309
    new-instance v0, Landroid/text/style/BackgroundColorSpan;

    const v1, 0x66f2c94c

    invoke-direct {v0, v1}, Landroid/text/style/BackgroundColorSpan;-><init>(I)V

    const-class v1, Landroid/text/style/BackgroundColorSpan;

    invoke-direct {p0, v1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleSimple(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V

    return-void
.end method

.method public final toggleItalic()V
    .registers 2

    const/4 v0, 0x2

    .line 297
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleStyle(I)V

    return-void
.end method

.method public final toggleQuote()V
    .registers 9

    .line 335
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->lineRange()[I

    move-result-object v0

    const/4 v1, 0x0

    .line 337
    aget v2, v0, v1

    const/4 v3, 0x1

    aget v4, v0, v3

    iget-object v5, p0, Lcom/etherealnymph/courseflow/RichEditText;->p:Lcom/etherealnymph/courseflow/Palette;

    const-class v6, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    if-ne v2, v4, :cond_20

    .line 338
    new-instance v0, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    iget v2, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-direct {v0, v2}, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;-><init>(I)V

    new-instance v2, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;

    invoke-direct {v2, v1}, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-direct {p0, v0, v6, v2}, Lcom/etherealnymph/courseflow/RichEditText;->queueOrRemove(Ljava/lang/Object;Ljava/lang/Class;Ljava/util/function/Predicate;)V

    return-void

    .line 341
    :cond_20
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    aget v4, v0, v1

    aget v7, v0, v3

    invoke-interface {v2, v4, v7, v6}, Landroid/text/Spanned;->getSpans(IILjava/lang/Class;)[Ljava/lang/Object;

    move-result-object v2

    .line 342
    array-length v4, v2

    if-lez v4, :cond_3e

    .line 343
    array-length v0, v2

    :goto_30
    if-ge v1, v0, :cond_52

    aget-object v3, v2, v1

    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v4

    invoke-interface {v4, v3}, Landroid/text/Spannable;->removeSpan(Ljava/lang/Object;)V

    add-int/lit8 v1, v1, 0x1

    goto :goto_30

    .line 345
    :cond_3e
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v2

    new-instance v4, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;

    iget v5, v5, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-direct {v4, v5}, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;-><init>(I)V

    aget v1, v0, v1

    aget v0, v0, v3

    const/16 v3, 0x21

    invoke-interface {v2, v4, v1, v0, v3}, Landroid/text/Spannable;->setSpan(Ljava/lang/Object;III)V

    .line 348
    :cond_52
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText;->notifyFormats()V

    return-void
.end method

.method public final toggleStrike()V
    .registers 3

    .line 305
    new-instance v0, Landroid/text/style/StrikethroughSpan;

    invoke-direct {v0}, Landroid/text/style/StrikethroughSpan;-><init>()V

    const-class v1, Landroid/text/style/StrikethroughSpan;

    invoke-direct {p0, v1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleSimple(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V

    return-void
.end method

.method public final toggleUnderline()V
    .registers 3

    .line 301
    new-instance v0, Landroid/text/style/UnderlineSpan;

    invoke-direct {v0}, Landroid/text/style/UnderlineSpan;-><init>()V

    const-class v1, Landroid/text/style/UnderlineSpan;

    invoke-direct {p0, v1, v0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleSimple(Ljava/lang/Class;Landroid/text/style/CharacterStyle;)V

    return-void
.end method
