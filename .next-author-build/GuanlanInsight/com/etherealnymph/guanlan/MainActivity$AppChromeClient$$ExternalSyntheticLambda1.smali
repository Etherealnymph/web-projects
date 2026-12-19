.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnCancelListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/webkit/JsResult;


# direct methods
.method public synthetic constructor <init>(Landroid/webkit/JsResult;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;->f$0:Landroid/webkit/JsResult;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onCancel(Landroid/content/DialogInterface;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;->f$0:Landroid/webkit/JsResult;

    packed-switch p1, :pswitch_data_10

    goto :goto_c

    .line 1610
    :pswitch_8
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void

    .line 1592
    :goto_c
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void

    :pswitch_data_10
    .packed-switch 0x0
        :pswitch_8
    .end packed-switch
.end method
