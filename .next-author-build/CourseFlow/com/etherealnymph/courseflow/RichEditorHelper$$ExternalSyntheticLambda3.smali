.class public final synthetic Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/BooleanSupplier;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RichEditText;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RichEditText;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final getAsBoolean()Z
    .registers 2

    iget v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/RichEditText;

    packed-switch v0, :pswitch_data_26

    goto :goto_21

    :pswitch_8
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isItalicActive()Z

    move-result p0

    return p0

    :pswitch_d
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isHighlightActive()Z

    move-result p0

    return p0

    :pswitch_12
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isQuoteActive()Z

    move-result p0

    return p0

    :pswitch_17
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isStrikeActive()Z

    move-result p0

    return p0

    :pswitch_1c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isBoldActive()Z

    move-result p0

    return p0

    :goto_21
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->isUnderlineActive()Z

    move-result p0

    return p0

    :pswitch_data_26
    .packed-switch 0x0
        :pswitch_1c
        :pswitch_17
        :pswitch_12
        :pswitch_d
        :pswitch_8
    .end packed-switch
.end method
