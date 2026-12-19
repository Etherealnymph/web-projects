.class public final synthetic Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RichEditText;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RichEditText;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/RichEditText;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/RichEditText;

    packed-switch v0, :pswitch_data_24

    goto :goto_20

    :pswitch_8
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleItalic()V

    return-void

    :pswitch_c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->insertTable()V

    return-void

    :pswitch_10
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleHighlight()V

    return-void

    :pswitch_14
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleQuote()V

    return-void

    :pswitch_18
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleStrike()V

    return-void

    :pswitch_1c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleBold()V

    return-void

    :goto_20
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/RichEditText;->toggleUnderline()V

    return-void

    :pswitch_data_24
    .packed-switch 0x0
        :pswitch_1c
        :pswitch_18
        :pswitch_14
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
